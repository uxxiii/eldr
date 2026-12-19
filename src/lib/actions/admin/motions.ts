'use server';

/**
 * Motion bank imports. Only sources the tournament itself made public:
 *  - Tabbycat tab sites (public, unauthenticated /api/v1 — motions the tournament released)
 *  - CSV files your team prepares (own motions, published tournament motion lists)
 * Every motion keeps a credit link back to its source.
 */
import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { classifyMotionType, guessFormat, guessLevel, guessYear, MOTION_FORMATS, tagTopics } from '@/lib/motions';
import { createServiceClient } from '@/lib/supabase/service';
import { adminDb, check, int, oneOf, optional, required, text } from './helpers';

export interface ImportState {
  ok: boolean;
  message?: string;
  log?: string[];
  imported?: number;
}

const UA = 'eldr-motion-bank/1.0 (+https://eldr.co.in)';

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': UA }, cache: 'no-store' });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  return res.json() as Promise<T>;
}

type TcTournament = { name: string; short_name?: string; slug: string; url: string };
type TcMotion = { id: number; text: string; info_slide?: string; info_slide_plain?: string; reference?: string; rounds?: { round: string; seq?: number }[] };
type TcRound = { url: string; name: string; seq: number; motions_released?: boolean; stage?: string };

/** Accepts "https://wudc2024.calicotab.com", ".../wudc/", or a full tournament URL. */
function tabOrigin(input: string) {
  const u = new URL(input.trim().startsWith('http') ? input.trim() : `https://${input.trim()}`);
  return { origin: u.origin, slugHint: u.pathname.split('/').filter(Boolean)[0] };
}

export async function importFromTabbycat(_prev: ImportState, fd: FormData): Promise<ImportState> {
  const log: string[] = [];
  let imported = 0;
  try {
    await adminDb();
    const db = createServiceClient();
    if (!db) return { ok: false, message: 'Service key not configured.' };
    const urls = text(fd, 'urls', 20000)
      .split(/\s+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 60);
    const overrideYear = int(fd, 'year', 0) || null;
    const overrideFormat = text(fd, 'format');
    const overrideLevel = text(fd, 'level');
    if (!urls.length) return { ok: false, message: 'Paste at least one tab site URL.' };

    for (const raw of urls) {
      try {
        const { origin, slugHint } = tabOrigin(raw);
        const tournaments = await getJson<TcTournament[]>(`${origin}/api/v1/tournaments`);
        const list = slugHint && tournaments.some((t) => t.slug === slugHint) ? tournaments.filter((t) => t.slug === slugHint) : tournaments;

        for (const t of list) {
          const base = `${origin}/api/v1/tournaments/${t.slug}`;
          const [motions, rounds] = await Promise.all([getJson<TcMotion[]>(`${base}/motions`), getJson<TcRound[]>(`${base}/rounds`).catch(() => [] as TcRound[])]);
          const roundByUrl = new Map(rounds.map((r) => [r.url, r]));
          const name = t.name || t.short_name || t.slug;
          const year = overrideYear ?? guessYear(name, t.short_name, origin);
          const format = MOTION_FORMATS.includes(overrideFormat as never) ? overrideFormat : guessFormat(`${name} ${origin}`);
          const level = ['school', 'university', 'open'].includes(overrideLevel) ? overrideLevel : guessLevel(`${name} ${origin}`);

          const { data: tour, error: tErr } = await db
            .from('motion_tournaments')
            .upsert({ name, short_name: t.short_name ?? null, year, format, level, tab_url: `${origin}/${t.slug}/`, source: 'tabbycat' }, { onConflict: 'name,year' })
            .select('id')
            .single();
          if (tErr) throw new Error(tErr.message);

          const rows = motions
            .filter((m) => m.text?.trim())
            .map((m) => {
              const r = m.rounds?.[0] ? roundByUrl.get(m.rounds[0].round) : undefined;
              // Respect the tournament's own release setting.
              if (r && r.motions_released === false) return null;
              const info = (m.info_slide_plain || m.info_slide || '').trim() || null;
              return {
                tournament_id: tour.id,
                text: m.text.trim(),
                info_slide: info,
                round: r?.name ?? null,
                round_seq: r?.seq ?? m.rounds?.[0]?.seq ?? null,
                topics: tagTopics(m.text, info, m.reference),
                motion_type: classifyMotionType(m.text),
                year,
                format,
                level,
                external_id: `tabbycat:${new URL(origin).host}:${m.id}`,
                source_url: `${origin}/${t.slug}/motions/`,
              };
            })
            .filter((r): r is NonNullable<typeof r> => r !== null);

          if (rows.length) {
            const { error, count } = await db.from('motions').upsert(rows, { onConflict: 'external_id', count: 'exact' });
            if (error) throw new Error(error.message);
            imported += count ?? rows.length;
          }
          log.push(`✓ ${name}${year ? ` (${year})` : ''} — ${rows.length} motions`);
        }
      } catch (e) {
        log.push(`✗ ${raw} — ${e instanceof Error ? e.message : 'failed'}`);
      }
    }
    revalidatePath('/motions');
    revalidatePath('/admin/motions');
    return { ok: true, imported, log, message: `Imported/updated ${imported} motions.` };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, message: e instanceof Error ? e.message : 'Import failed.', log };
  }
}

/** Minimal RFC-4180 CSV parser (quotes, commas, newlines in quotes). */
function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let q = false;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (q) {
      if (c === '"' && input[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && input[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((x) => x.trim()));
}

/**
 * CSV columns (header row required, case-insensitive):
 *   motion (required), tournament, year, format, level, round, info_slide, topics (; separated), source_url
 */
export async function importFromCsv(_prev: ImportState, fd: FormData): Promise<ImportState> {
  try {
    await adminDb();
    const db = createServiceClient();
    if (!db) return { ok: false, message: 'Service key not configured.' };
    const file = fd.get('file');
    if (!(file instanceof File) || !file.size) return { ok: false, message: 'Choose a CSV file.' };
    if (file.size > 8 * 1024 * 1024) return { ok: false, message: 'CSV must be under 8 MB.' };

    const rows = parseCsv(await file.text());
    const header = rows.shift()?.map((h) => h.trim().toLowerCase().replace(/\s+/g, '_')) ?? [];
    const col = (name: string) => header.indexOf(name);
    if (col('motion') < 0) return { ok: false, message: 'CSV needs a "motion" column.' };

    const tourIds = new Map<string, string>();
    const out: Record<string, unknown>[] = [];
    for (const r of rows) {
      const get = (n: string) => (col(n) >= 0 ? (r[col(n)] ?? '').trim() : '');
      const textValue = get('motion');
      if (!textValue) continue;
      const tName = get('tournament') || 'eldr. motions';
      const year = Number.parseInt(get('year'), 10) || guessYear(tName);
      const format = MOTION_FORMATS.includes(get('format') as never) ? get('format') : guessFormat(tName);
      const level = ['school', 'university', 'open'].includes(get('level')) ? get('level') : guessLevel(tName);
      const key = `${tName}|${year ?? ''}`;
      if (!tourIds.has(key)) {
        const { data, error } = await db
          .from('motion_tournaments')
          .upsert({ name: tName, year, format, level, tab_url: get('source_url') || null, source: 'csv' }, { onConflict: 'name,year' })
          .select('id')
          .single();
        if (error) throw new Error(error.message);
        tourIds.set(key, data.id);
      }
      const info = get('info_slide') || null;
      const topics = get('topics') ? get('topics').split(/[;|]/).map((s) => s.trim()).filter(Boolean) : tagTopics(textValue, info);
      out.push({
        tournament_id: tourIds.get(key),
        text: textValue,
        info_slide: info,
        round: get('round') || null,
        topics,
        motion_type: classifyMotionType(textValue),
        year,
        format,
        level,
        source_url: get('source_url') || null,
        // Stable id so re-importing the same file updates instead of duplicating.
        external_id: `csv:${tName.toLowerCase()}:${year ?? ''}:${textValue.toLowerCase().replace(/\W+/g, ' ').trim().slice(0, 180)}`,
      });
    }
    let imported = 0;
    for (let i = 0; i < out.length; i += 500) {
      const { error, count } = await db.from('motions').upsert(out.slice(i, i + 500), { onConflict: 'external_id', count: 'exact' });
      if (error) throw new Error(error.message);
      imported += count ?? Math.min(500, out.length - i);
    }
    revalidatePath('/motions');
    revalidatePath('/admin/motions');
    return { ok: true, imported, message: `Imported/updated ${imported} motions from ${tourIds.size} tournaments.` };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, message: e instanceof Error ? e.message : 'Import failed.' };
  }
}

export async function saveMotion(fd: FormData) {
  const { db } = await adminDb();
  const id = required(fd, 'id', 'Motion');
  const textValue = required(fd, 'text', 'Motion', 1000);
  const info = optional(fd, 'info_slide', 4000);
  check(
    await db
      .from('motions')
      .update({
        text: textValue,
        info_slide: info,
        round: optional(fd, 'round', 80),
        topics: fd.getAll('topics').map(String).filter(Boolean).slice(0, 6),
        motion_type: classifyMotionType(textValue),
        status: oneOf(text(fd, 'status'), ['published', 'hidden'] as const, 'published'),
      })
      .eq('id', id),
    'save motion'
  );
  revalidatePath('/motions');
  revalidatePath('/admin/motions');
}

export async function addMotion(fd: FormData) {
  const { db } = await adminDb();
  const tName = required(fd, 'tournament', 'Tournament', 200);
  const year = int(fd, 'year', 0) || null;
  const format = oneOf(text(fd, 'format'), MOTION_FORMATS, 'Other');
  const level = oneOf(text(fd, 'level'), ['school', 'university', 'open'] as const, guessLevel(tName));
  const { data: tour } = check(
    await db.from('motion_tournaments').upsert({ name: tName, year, format, level, source: 'manual' }, { onConflict: 'name,year' }).select('id').single(),
    'save tournament'
  );
  const textValue = required(fd, 'text', 'Motion', 1000);
  const info = optional(fd, 'info_slide', 4000);
  check(
    await db.from('motions').insert({
      tournament_id: tour.id,
      text: textValue,
      info_slide: info,
      round: optional(fd, 'round', 80),
      topics: tagTopics(textValue, info),
      motion_type: classifyMotionType(textValue),
      year,
      format,
      level,
    }),
    'add motion'
  );
  revalidatePath('/motions');
  revalidatePath('/admin/motions');
}

export async function deleteMotion(fd: FormData) {
  const { db } = await adminDb();
  check(await db.from('motions').delete().eq('id', required(fd, 'id', 'Motion')), 'delete motion');
  revalidatePath('/motions');
  revalidatePath('/admin/motions');
}
