/**
 * Bulk-import motions from a CSV (supports both Admin CSV and 39k dataset columns):
 *   motion (required), tournament / tournament_name, year, format / style,
 *   level, round, info_slide / infoslide, topics, source_url / tab_url, country
 *
 *   npm run motions:import -- "motions 39k data.csv"
 *
 * Re-running is safe: rows are keyed so the same motion updates instead of duplicating.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { classifyMotionType, guessFormat, guessLevel, guessYear, MOTION_FORMATS, tagTopics } from '../src/lib/motions.ts';

const args = process.argv.slice(2).filter((a) => a !== '--');
const dryRun = args.includes('--dry-run');
const file = args.find((a) => !a.startsWith('--'));
if (!file) {
  console.error('Usage: npm run motions:import -- path/to/motions.csv');
  process.exit(1);
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing Supabase keys in .env.local');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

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

function normalizeFormat(raw: string, fallbackText: string): (typeof MOTION_FORMATS)[number] {
  const s = raw.trim();
  if (MOTION_FORMATS.includes(s as never)) return s as (typeof MOTION_FORMATS)[number];
  const low = s.toLowerCase();
  if (low === 'bp' || low.includes('british')) return 'BP';
  if (low.includes('asian') || low.includes('austral') || low === 'ap') return 'AP';
  if (low.includes('world schools') || low.includes('wsdc')) return 'WSDC';
  if (low.includes('public forum') || low === 'pf') return 'PF';
  if (low.includes('lincoln') || low === 'ld') return 'LD';
  return guessFormat(fallbackText);
}

function normalizeLevel(raw: string, fallbackText: string): 'school' | 'university' | 'open' {
  const low = raw.trim().toLowerCase();
  if (low.startsWith('school')) return 'school';
  if (low.startsWith('univ') || low.startsWith('unvers') || low === 'varsity') return 'university';
  if (low === 'open' || low === 'mixed') return 'open';
  return guessLevel(fallbackText);
}

const rows = parseCsv(readFileSync(file, 'utf8'));
const header = rows.shift()!.map((h) => h.trim().toLowerCase().replace(/\s+/g, '_'));
const col = (n: string) => header.indexOf(n);
if (col('motion') < 0) {
  console.error('CSV needs a "motion" column');
  process.exit(1);
}

const getAny = (r: string[], ...names: string[]) => {
  for (const n of names) {
    const idx = col(n);
    if (idx >= 0) {
      const v = (r[idx] ?? '').trim();
      if (v) return v;
    }
  }
  return '';
};

type TourEntry = {
  name: string;
  year: number | null;
  format: string;
  level: string;
  country: string | null;
  tab_url: string | null;
  source: 'csv';
};

const tours = new Map<string, TourEntry>();
const parsedRows: Array<{
  tKey: string;
  text: string;
  info: string | null;
  round: string | null;
  topics: string[];
  motion_type: string;
  year: number | null;
  format: string;
  level: string;
  source_url: string | null;
  external_id: string;
}> = [];
const seen = new Set<string>();

// Same wording = same motion, whatever its source. Load what's already in the bank (from
// Tabbycat imports or added by hand) so a CSV never adds a second copy.
const norm = (t: string) => t.toLowerCase().replace(/^this house|^th[wbr]?\b/, '').replace(/[^a-z0-9]+/g, ' ').trim();
const existing = new Set<string>();
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from('motions').select('text, external_id').range(from, from + 999);
  if (error) throw new Error(`Reading existing motions: ${error.message}`);
  for (const m of data ?? []) if (!m.external_id?.startsWith('csv:')) existing.add(norm(m.text));
  if (!data || data.length < 1000) break;
}
let skippedExisting = 0;

for (const r of rows) {
  const text = getAny(r, 'motion');
  if (!text) continue;
  const tName = getAny(r, 'tournament', 'tournament_name') || 'Unknown tournament';
  const sourceUrl = getAny(r, 'source_url', 'tab_url') || null;
  const yearRaw = getAny(r, 'year');
  const year = (yearRaw ? Number.parseInt(yearRaw, 10) : null) || guessYear(tName, sourceUrl);
  const format = normalizeFormat(getAny(r, 'format', 'style'), `${tName} ${sourceUrl ?? ''}`);
  const level = normalizeLevel(getAny(r, 'level'), `${tName} ${sourceUrl ?? ''}`);
  const country = getAny(r, 'country') || null;
  const tKey = `${tName}|${year ?? ''}`;

  if (!tours.has(tKey)) {
    tours.set(tKey, {
      name: tName,
      year,
      format,
      level,
      country,
      tab_url: sourceUrl,
      source: 'csv',
    });
  }

  const info = getAny(r, 'info_slide', 'infoslide') || null;
  const round = getAny(r, 'round') || null;
  const hash = createHash('sha1').update(`${tName}|${year ?? ''}|${text}`).digest('hex').slice(0, 14);
  const extId = `csv:${hash}`;
  if (seen.has(extId)) continue;
  seen.add(extId);
  if (existing.has(norm(text))) {
    skippedExisting++;
    continue;
  }

  const topicsRaw = getAny(r, 'topics');
  parsedRows.push({
    tKey,
    text,
    info,
    round,
    topics: topicsRaw ? topicsRaw.split(/[;|]/).map((s) => s.trim()).filter(Boolean) : tagTopics(text, info),
    motion_type: classifyMotionType(text),
    year,
    format,
    level,
    source_url: sourceUrl,
    external_id: extId,
  });
}

console.log(
  `Parsed ${parsedRows.length} new motions across ${tours.size} tournaments (${skippedExisting} already in the bank, skipped).`,
);
if (dryRun) {
  const tally = (k: 'format' | 'level' | 'year') =>
    Object.entries(parsedRows.reduce<Record<string, number>>((a, m) => ((a[String(m[k] ?? 'none')] = (a[String(m[k] ?? 'none')] ?? 0) + 1), a), {}))
      .sort((a, b) => b[1] - a[1])
      .map(([v, n]) => `${v}: ${n}`)
      .join(' · ');
  console.log(`Formats → ${tally('format')}\nLevels → ${tally('level')}\nYears → ${tally('year')}`);
  console.log('Dry run — nothing written.');
  process.exit(0);
}
console.log('Upserting tournaments...');

const tourIds = new Map<string, string>();
const tourList = [...tours.values()];
for (let i = 0; i < tourList.length; i += 200) {
  const chunk = tourList.slice(i, i + 200);
  const { data, error } = await db
    .from('motion_tournaments')
    .upsert(chunk, { onConflict: 'name,year' })
    .select('id, name, year');
  if (error) throw new Error(`Tournament batch ${i}: ${error.message}`);
  for (const row of data ?? []) {
    tourIds.set(`${row.name}|${row.year ?? ''}`, row.id);
  }
  process.stdout.write(`\rTournaments: ${Math.min(i + 200, tourList.length)}/${tourList.length}`);
}

console.log('\nUpserting motions...');
let done = 0;
for (let i = 0; i < parsedRows.length; i += 500) {
  const batch = parsedRows.slice(i, i + 500).map((m) => ({
    tournament_id: tourIds.get(m.tKey) ?? null,
    text: m.text,
    info_slide: m.info,
    round: m.round,
    topics: m.topics,
    motion_type: m.motion_type,
    year: m.year,
    format: m.format,
    level: m.level,
    source_url: m.source_url,
    external_id: m.external_id,
  }));
  const { error } = await db.from('motions').upsert(batch, { onConflict: 'external_id' });
  if (error) throw new Error(`Motion batch ${i}: ${error.message}`);
  done += batch.length;
  process.stdout.write(`\rMotions: ${done}/${parsedRows.length}`);
}
console.log(`\n✓ Imported/updated ${parsedRows.length} motions from ${tourList.length} tournaments.`);
