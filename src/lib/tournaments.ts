/**
 * Live tournament calendar, read straight from the public "Official Global Debating
 * Spreadsheet". The sheet's own maintainers keep it current; the site re-reads it every
 * 30 minutes (or immediately via Admin → Tournaments → Sync now), so nothing is copied by hand.
 *
 * Sheet layout (per tab): a few legend rows, then repeating blocks of
 *   <Month [Year]>
 *   Competition Name | Online/In Person | Format | Date | Timezone | Reg Link | ...
 *   <one row per tournament>
 * Column positions differ between tabs, so each header row is mapped by name.
 */

export const TOURNAMENT_SHEET_ID = '1R9s3MAh1H_7rJ9NQhO18p6o7bvekrIDTk27l7emXk6o';
export const TOURNAMENT_SHEET_URL = `https://docs.google.com/spreadsheets/d/${TOURNAMENT_SHEET_ID}/edit`;
export const TOURNAMENTS_TAG = 'tournaments';
const REFRESH_SECONDS = 1800;

const CALENDAR_TABS = [
  { gid: 1102100871, level: 'university', year: 2026 },
  { gid: 1155863818, level: 'university', year: 2027 },
  { gid: 1594377289, level: 'school', year: 2026 },
] as const;
const ARCHIVE_GID = 1347151811;

export type TournamentLevel = 'university' | 'school';
export type TournamentFormat = 'BP' | 'AP' | 'WSDC' | 'Other';
export type TournamentMode = 'online' | 'in-person' | 'hybrid' | 'unknown';
export type TLink = { label: string; url: string };

export type Tournament = {
  id: string;
  name: string;
  level: TournamentLevel;
  format: TournamentFormat;
  formatLabel: string;
  mode: TournamentMode;
  modeLabel: string;
  dateLabel: string;
  start: string | null; // ISO yyyy-mm-dd
  end: string | null;
  monthKey: string; // yyyy-mm (for grouping)
  timezone: string;
  regLinks: TLink[];
  regNote: string;
  infoLinks: TLink[];
  infoNote: string;
  judgeRule: string;
  fees: string;
  free: boolean;
  profit: string;
  teamCap: string;
  /** 'sheet' = from the spreadsheet; 'custom' = added by the eldr. team in the admin. */
  source: 'sheet' | 'custom';
  /** Shown first with an "eldr. pick" badge. */
  featured: boolean;
};

export type ArchiveEntry = { category: string; name: string; format: string; date: string; url: string };

// ---------------------------------------------------------------------------
// CSV + fetch
// ---------------------------------------------------------------------------
export function parseCsv(input: string): string[][] {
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
    } else if (c === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (c !== '\r') field += c;
  }
  if (field || row.length) rows.push([...row, field]);
  return rows;
}

async function fetchTab(gid: number): Promise<string[][]> {
  const res = await fetch(`https://docs.google.com/spreadsheets/d/${TOURNAMENT_SHEET_ID}/export?format=csv&gid=${gid}`, {
    next: { revalidate: REFRESH_SECONDS, tags: [TOURNAMENTS_TAG] },
  });
  if (!res.ok) throw new Error(`Sheet tab ${gid}: HTTP ${res.status}`);
  return parseCsv(await res.text());
}

// ---------------------------------------------------------------------------
// Field helpers
// ---------------------------------------------------------------------------
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH_RE = /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/gi;
const monthIndex = (m: string) => MONTHS.indexOf(m.slice(0, 3).toLowerCase());
const clean = (s: string | undefined) => (s ?? '').replace(/\u00a0/g, ' ').trim();
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** "January 2027" / "December" section rows → month index (+ year if given). */
function monthHeader(row: string[]): { month: number; year: number | null } | null {
  const first = clean(row[0]);
  if (!first || row.slice(1).some((c) => clean(c))) return null;
  const m = first.match(/^([A-Za-z]+)\.?\s*(\d{4})?$/);
  if (!m) return null;
  const idx = monthIndex(m[1]);
  if (idx < 0 || m[1].length < 3) return null;
  return { month: idx, year: m[2] ? Number(m[2]) : null };
}

/** Best-effort start/end from free text like "Dec 27 - Jan 4", "19th-20th December", "January 9-10". */
export function parseDates(text: string, sectionMonth: number, sectionYear: number): { start: string | null; end: string | null } {
  const t = text.replace(/(\d+)(st|nd|rd|th)\b/gi, '$1');
  const months = [...t.matchAll(MONTH_RE)].map((m) => monthIndex(m[1]));
  const days = [...t.matchAll(/\b(\d{1,2})\b/g)].map((m) => Number(m[1])).filter((d) => d >= 1 && d <= 31);
  const yearInText = t.match(/\b(20\d{2})\b/);
  if (!days.length) return { start: null, end: null };

  const sm = months[0] ?? sectionMonth;
  const em = months.length > 1 ? months[months.length - 1] : sm;
  let sy = yearInText ? Number(yearInText[1]) : sectionYear;
  // A "January" event listed under a December section belongs to the next year.
  if (!yearInText && sectionMonth >= 10 && sm <= 1) sy += 1;
  const ey = em < sm ? sy + 1 : sy;
  const sd = days[0];
  const ed = days.length > 1 ? days[days.length - 1] : sd;
  return { start: iso(sy, sm, sd), end: iso(ey, em, Math.max(ed, em === sm && ey === sy ? sd : 1)) };
}

function normFormat(raw: string): { format: TournamentFormat; label: string } {
  const label = clean(raw).replace(/\s+/g, ' ');
  const low = label.toLowerCase();
  if (/\bbp\b|british|\bbpd\b/.test(low)) return { format: 'BP', label: label || 'BP' };
  if (/\bap\b|\bapd\b|asian|austral/.test(low)) return { format: 'AP', label: label || 'AP' };
  if (/wsdc|world schools/.test(low)) return { format: 'WSDC', label: label || 'WSDC' };
  return { format: 'Other', label: label || 'TBA' };
}

function normMode(raw: string): { mode: TournamentMode; label: string } {
  const label = clean(raw).replace(/\s+/g, ' ');
  const low = label.toLowerCase();
  const online = /online|virtual|zoom|discord/.test(low);
  const inPerson = /in[\s-]?person|on[\s-]?site|offline/.test(low);
  if (online && inPerson) return { mode: 'hybrid', label };
  if (online) return { mode: 'online', label: label || 'Online' };
  if (inPerson) return { mode: 'in-person', label };
  return { mode: 'unknown', label: label || 'TBA' };
}

const URL_RE = /(https?:\/\/[^\s|,;)"'<>]+|\b(?:www\.|forms\.gle\/|linktr\.ee\/|bit\.ly\/|tinyurl\.com\/|fb\.me\/|openfloordebate\.net)[^\s|,;)"'<>]*)/gi;

function hostLabel(url: string): string {
  const h = url.replace(/^https?:\/\//, '').toLowerCase();
  if (h.startsWith('forms.gle') || h.includes('docs.google.com/forms')) return 'Registration form';
  if (h.includes('facebook.com') || h.startsWith('fb.me')) return 'Facebook';
  if (h.includes('instagram.com')) return 'Instagram';
  if (h.includes('linktr.ee')) return 'Linktree';
  if (h.includes('docs.google.com/document')) return 'Info document';
  if (h.includes('drive.google.com')) return 'Info pack';
  if (h.includes('calicotab') || h.includes('tabbycat')) return 'Tab';
  return 'Link';
}

/** Pull every link out of a cell, labelling each with the words in front of it ("Judge:", "SPEAKERS REGISTRATION"…). */
export function extractLinks(cell: string): { links: TLink[]; note: string } {
  const text = clean(cell);
  const links: TLink[] = [];
  const seen = new Set<string>();
  let pendingLabel = '';
  for (const line of text.split(/\n/)) {
    const urls = [...line.matchAll(URL_RE)];
    if (!urls.length) {
      const l = line.trim();
      pendingLabel = l && l.length <= 40 ? l.replace(/[:\-–]+$/, '').trim() : '';
      continue;
    }
    let cursor = 0;
    for (const m of urls) {
      const raw = m[0].replace(/[.)\]]+$/, '');
      const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      const before = line.slice(cursor, m.index).replace(/[:\-–|]+\s*$/, '').trim();
      cursor = (m.index ?? 0) + m[0].length;
      if (seen.has(url)) continue;
      seen.add(url);
      const label = (before && before.length <= 40 ? before : pendingLabel) || hostLabel(url);
      links.push({ label: label.charAt(0).toUpperCase() + label.slice(1).toLowerCase(), url });
    }
    pendingLabel = '';
  }
  const note = links.length ? '' : text;
  return { links, note: /^(tba|tbd|n\/?a|-|reg link)$/i.test(note) ? '' : note };
}

// ---------------------------------------------------------------------------
// Calendar
// ---------------------------------------------------------------------------
const COLS: Record<string, string> = {
  'competition name': 'name',
  'online/in person': 'mode',
  format: 'format',
  date: 'date',
  timezone: 'timezone',
  'reg link': 'reg',
  'judge rule': 'judge',
  fees: 'fees',
  'profit status': 'profit',
  'team cap': 'cap',
  'info link': 'info',
};

function parseCalendarTab(rows: string[][], level: TournamentLevel, defaultYear: number): Tournament[] {
  const out: Tournament[] = [];
  let map: Record<string, number> | null = null;
  let month = 0;
  let year = defaultYear;
  let lastMonth = -1;

  for (const row of rows) {
    const mh = monthHeader(row);
    if (mh) {
      if (mh.year) year = mh.year;
      else if (lastMonth >= 0 && mh.month < lastMonth) year += 1; // Dec → Jan rolls over
      month = mh.month;
      lastMonth = mh.month;
      continue;
    }
    if (clean(row[0]).toLowerCase() === 'competition name') {
      map = {};
      row.forEach((h, i) => {
        const key = COLS[clean(h).toLowerCase()];
        if (key && !(key in map!)) map![key] = i;
      });
      continue;
    }
    if (!map) continue;
    const get = (k: string) => (k in map! ? clean(row[map![k]]) : '');
    const name = get('name').replace(/\s+/g, ' ');
    if (!name || name.length < 3) continue;
    if (!get('date') && !get('format') && !get('mode') && !get('reg')) continue;

    const { start, end } = parseDates(get('date'), month, year);
    // Skip stray notes (no date, no links) that people sometimes type into the sheet.
    if (!start && !/https?:|forms\.gle|linktr\.ee/i.test(get('reg') + get('info'))) continue;
    const fmt = normFormat(get('format'));
    const md = normMode(get('mode'));
    const reg = extractLinks(get('reg'));
    const info = extractLinks(get('info'));
    const fees = get('fees');
    const monthKey = start ? start.slice(0, 7) : `${year}-${String(month + 1).padStart(2, '0')}`;
    out.push({
      id: `${level}-${monthKey}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60)}`,
      name,
      level,
      format: fmt.format,
      formatLabel: fmt.label,
      mode: md.mode,
      modeLabel: md.label,
      dateLabel: get('date') || 'TBA',
      start,
      end,
      monthKey,
      timezone: get('timezone'),
      regLinks: reg.links,
      regNote: reg.note,
      infoLinks: info.links,
      infoNote: info.note,
      judgeRule: get('judge'),
      fees: /^https?:/i.test(fees) ? '' : fees,
      free: /\bfree\b/i.test(fees),
      profit: /^https?:/i.test(get('profit')) ? '' : get('profit'),
      teamCap: get('cap'),
      source: 'sheet',
      featured: false,
    });
  }
  return out;
}

export async function getTournaments(): Promise<{ tournaments: Tournament[]; ok: boolean }> {
  const results = await Promise.allSettled(CALENDAR_TABS.map((t) => fetchTab(t.gid)));
  const all: Tournament[] = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') all.push(...parseCalendarTab(r.value, CALENDAR_TABS[i].level, CALENDAR_TABS[i].year));
  });
  // The same event can appear on two tabs (e.g. a December event on both 2026 and 2027).
  const byId = new Map<string, Tournament>();
  for (const t of all) if (!byId.has(t.id)) byId.set(t.id, t);
  const tournaments = [...byId.values()].sort((a, b) => (a.start ?? `${a.monthKey}-99`).localeCompare(b.start ?? `${b.monthKey}-99`));
  return { tournaments, ok: results.some((r) => r.status === 'fulfilled') };
}

// ---------------------------------------------------------------------------
// Results archive ("Tabs" sheet): category blocks side by side
// ---------------------------------------------------------------------------
export function parseArchive(rows: string[][]): ArchiveEntry[] {
  if (rows.length < 3) return [];
  const titles = rows[0].map(clean);
  const heads = rows[1].map((h) => clean(h).toLowerCase());
  const starts = titles.map((t, i) => (t ? i : -1)).filter((i) => i >= 0);
  const out: ArchiveEntry[] = [];
  const seen = new Set<string>();
  starts.forEach((s, bi) => {
    const endCol = starts[bi + 1] ?? heads.length;
    const cols = heads.slice(s, endCol);
    const find = (re: RegExp) => {
      const i = cols.findIndex((h) => re.test(h));
      return i < 0 ? -1 : s + i;
    };
    const nameCol = find(/^tournament|region/);
    const linkCol = find(/link/);
    const fmtCol = find(/^format/);
    const dateCol = find(/^date/);
    if (nameCol < 0 || linkCol < 0) return;
    const category = titles[s].replace(/\s+/g, ' ');
    for (const row of rows.slice(2)) {
      const name = clean(row[nameCol]).replace(/\s+/g, ' ');
      const link = extractLinks(clean(row[linkCol])).links[0]?.url;
      if (!name || !link || seen.has(link)) continue;
      seen.add(link);
      out.push({ category, name, format: fmtCol >= 0 ? clean(row[fmtCol]) : '', date: dateCol >= 0 ? clean(row[dateCol]) : '', url: link });
    }
  });
  return out;
}

export async function getTournamentArchive(): Promise<ArchiveEntry[]> {
  try {
    return parseArchive(await fetchTab(ARCHIVE_GID));
  } catch {
    return [];
  }
}
