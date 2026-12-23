import 'server-only';
import { createPublicClient } from './supabase/public';
import { getTournaments, type Tournament, type TournamentFormat, type TournamentLevel } from './tournaments';

/**
 * Admin control over the Tournaments page, stored in site_settings under "tournaments":
 *  - hidden: ids of spreadsheet rows the team has removed from the site
 *  - custom: tournaments the team added by hand (eldr. events, partner tournaments…)
 */
export type CustomTournament = {
  id: string;
  name: string;
  level: TournamentLevel;
  format: TournamentFormat;
  formatLabel: string;
  mode: 'online' | 'in-person' | 'hybrid';
  location: string;
  start: string; // yyyy-mm-dd
  end: string | null;
  timezone: string;
  regUrl: string;
  infoUrl: string;
  fees: string;
  note: string;
  featured: boolean;
};

export type TournamentOverrides = { hidden: string[]; custom: CustomTournament[] };

export const TOURNAMENT_SETTINGS_KEY = 'tournaments';
const EMPTY: TournamentOverrides = { hidden: [], custom: [] };

export function normalizeOverrides(value: unknown): TournamentOverrides {
  const v = (value ?? {}) as Partial<TournamentOverrides>;
  return {
    hidden: Array.isArray(v.hidden) ? v.hidden.filter((x): x is string => typeof x === 'string') : [],
    custom: Array.isArray(v.custom) ? (v.custom as CustomTournament[]) : [],
  };
}

export async function getTournamentOverrides(): Promise<TournamentOverrides> {
  const db = createPublicClient();
  if (!db) return EMPTY;
  const { data } = await db.from('site_settings').select('value').eq('key', TOURNAMENT_SETTINGS_KEY).maybeSingle();
  return normalizeOverrides(data?.value);
}

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "9 Jan 2027", "9–10 Jan 2027", "30 Jan – 2 Feb 2027" */
export function formatDateRange(start: string, end: string | null) {
  const [sy, sm, sd] = start.split('-').map(Number);
  if (!end || end === start) return `${sd} ${SHORT[sm - 1]} ${sy}`;
  const [ey, em, ed] = end.split('-').map(Number);
  if (sy === ey && sm === em) return `${sd}–${ed} ${SHORT[sm - 1]} ${sy}`;
  if (sy === ey) return `${sd} ${SHORT[sm - 1]} – ${ed} ${SHORT[em - 1]} ${sy}`;
  return `${sd} ${SHORT[sm - 1]} ${sy} – ${ed} ${SHORT[em - 1]} ${ey}`;
}

export function customToTournament(c: CustomTournament): Tournament {
  const modeLabel = c.mode === 'online' ? 'Online' : c.mode === 'hybrid' ? `Hybrid${c.location ? ` · ${c.location}` : ''}` : c.location || 'In person';
  return {
    id: c.id,
    name: c.name,
    level: c.level,
    format: c.format,
    formatLabel: c.formatLabel || c.format,
    mode: c.mode,
    modeLabel,
    dateLabel: formatDateRange(c.start, c.end),
    start: c.start,
    end: c.end ?? c.start,
    monthKey: c.start.slice(0, 7),
    timezone: c.timezone,
    regLinks: c.regUrl ? [{ label: 'Register', url: c.regUrl }] : [],
    regNote: '',
    infoLinks: c.infoUrl ? [{ label: 'More info', url: c.infoUrl }] : [],
    infoNote: c.note,
    judgeRule: '',
    fees: c.fees,
    free: /\bfree\b/i.test(c.fees),
    profit: '',
    teamCap: '',
    source: 'custom',
    featured: c.featured,
  };
}

/** Spreadsheet tournaments minus the hidden ones, plus the team's own. */
export async function getTournamentListing(): Promise<{ tournaments: Tournament[]; ok: boolean; overrides: TournamentOverrides }> {
  const [{ tournaments, ok }, overrides] = await Promise.all([getTournaments(), getTournamentOverrides()]);
  const hidden = new Set(overrides.hidden);
  const merged = [...tournaments.filter((t) => !hidden.has(t.id)), ...overrides.custom.map(customToTournament)];
  merged.sort(
    (a, b) =>
      (a.start ?? `${a.monthKey}-99`).localeCompare(b.start ?? `${b.monthKey}-99`) ||
      Number(b.featured) - Number(a.featured),
  );
  // The page still works from the team's own list if the spreadsheet is unreachable.
  return { tournaments: merged, ok: ok || overrides.custom.length > 0, overrides };
}
