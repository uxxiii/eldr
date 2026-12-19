/**
 * Bulk-import motions from a CSV (same columns as Admin → Motion bank → Import CSV):
 *   motion (required), tournament, year, format, level, round, info_slide, topics, source_url
 *
 *   npm run motions:import -- path/to/motions.csv
 *
 * Re-running is safe: rows are keyed so the same motion updates instead of duplicating.
 */
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { classifyMotionType, guessFormat, guessLevel, guessYear, MOTION_FORMATS, tagTopics } from '../src/lib/motions.ts';

const file = process.argv.slice(2).find((a) => a !== '--');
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

const rows = parseCsv(readFileSync(file, 'utf8'));
const header = rows.shift()!.map((h) => h.trim().toLowerCase().replace(/\s+/g, '_'));
const col = (n: string) => header.indexOf(n);
if (col('motion') < 0) {
  console.error('CSV needs a "motion" column');
  process.exit(1);
}

const tourIds = new Map<string, string>();
const out: Record<string, unknown>[] = [];
const seen = new Set<string>();
for (const r of rows) {
  const get = (n: string) => (col(n) >= 0 ? (r[col(n)] ?? '').trim() : '');
  const text = get('motion');
  if (!text) continue;
  const tName = get('tournament') || 'Unknown tournament';
  const year = Number.parseInt(get('year'), 10) || guessYear(tName);
  const format = MOTION_FORMATS.includes(get('format') as never) ? get('format') : guessFormat(`${tName} ${get('source_url')}`);
  const level = ['school', 'university', 'open'].includes(get('level')) ? get('level') : guessLevel(`${tName} ${get('source_url')}`);
  const key = `${tName}|${year ?? ''}`;
  if (!tourIds.has(key)) {
    const { data, error } = await db
      .from('motion_tournaments')
      .upsert({ name: tName, year, format, level, tab_url: get('source_url') || null, source: 'csv' }, { onConflict: 'name,year' })
      .select('id')
      .single();
    if (error) throw new Error(`${tName}: ${error.message}`);
    tourIds.set(key, data.id);
  }
  const info = get('info_slide') || null;
  const extId = `csv:${tName.toLowerCase()}:${year ?? ''}:${text.toLowerCase().replace(/\W+/g, ' ').trim().slice(0, 180)}`;
  if (seen.has(extId)) continue;
  seen.add(extId);
  out.push({
    tournament_id: tourIds.get(key),
    text,
    info_slide: info,
    round: get('round') || null,
    topics: get('topics') ? get('topics').split(/[;|]/).map((s) => s.trim()).filter(Boolean) : tagTopics(text, info),
    motion_type: classifyMotionType(text),
    year,
    format,
    level,
    source_url: get('source_url') || null,
    external_id: extId,
  });
}

let done = 0;
for (let i = 0; i < out.length; i += 500) {
  const { error } = await db.from('motions').upsert(out.slice(i, i + 500), { onConflict: 'external_id' });
  if (error) throw new Error(error.message);
  done += Math.min(500, out.length - i);
  process.stdout.write(`\r${done}/${out.length} motions`);
}
console.log(`\n✓ Imported/updated ${out.length} motions from ${tourIds.size} tournaments.`);
