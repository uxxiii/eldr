'use client';

import { ArrowUpRight, CalendarDays, Clock, Globe2, MapPin, Search, Trophy, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ArchiveEntry, Tournament, TournamentFormat, TournamentLevel } from '@/lib/tournaments';

const FORMATS: TournamentFormat[] = ['BP', 'AP', 'WSDC', 'Other'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const chip = (on: boolean) =>
  `cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
    on ? 'border-ink bg-ink text-white' : 'border-navy-900/15 bg-white text-navy-900/75 hover:border-navy-900/35'
  }`;

const monthLabel = (key: string) => {
  const [y, m] = key.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
};

export function TournamentBrowser({ tournaments, archive, today }: { tournaments: Tournament[]; archive: ArchiveEntry[]; today: string }) {
  const [view, setView] = useState<'upcoming' | 'archive'>('upcoming');

  return (
    <div>
      <div className="mb-8 inline-flex rounded-full bg-blue-25 p-1" role="tablist" aria-label="Tournament view">
        {(
          [
            ['upcoming', `Upcoming · ${tournaments.length}`],
            ['archive', `Past tabs & results · ${archive.length}`],
          ] as const
        ).map(([v, label]) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${view === v ? 'bg-white text-ink shadow-sm' : 'text-navy-900/65 hover:text-ink'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {view === 'upcoming' ? <Upcoming tournaments={tournaments} today={today} /> : <Archive entries={archive} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
function Upcoming({ tournaments, today }: { tournaments: Tournament[]; today: string }) {
  const [q, setQ] = useState('');
  const [level, setLevel] = useState<'all' | TournamentLevel>('all');
  const [formats, setFormats] = useState<TournamentFormat[]>([]);
  const [mode, setMode] = useState<'all' | 'online' | 'in-person'>('all');
  const [freeOnly, setFreeOnly] = useState(false);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return tournaments.filter(
      (t) =>
        (level === 'all' || t.level === level) &&
        (!formats.length || formats.includes(t.format)) &&
        (mode === 'all' || t.mode === mode || t.mode === 'hybrid') &&
        (!freeOnly || t.free) &&
        (!needle || `${t.name} ${t.formatLabel} ${t.modeLabel} ${t.timezone}`.toLowerCase().includes(needle)),
    );
  }, [tournaments, q, level, formats, mode, freeOnly]);

  const groups = useMemo(() => {
    const m = new Map<string, Tournament[]>();
    for (const t of filtered) (m.get(t.monthKey) ?? m.set(t.monthKey, []).get(t.monthKey)!).push(t);
    // eldr. picks lead each month; everything else keeps date order.
    for (const list of m.values()) list.sort((a, b) => Number(b.featured) - Number(a.featured));
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const active = q || level !== 'all' || formats.length || mode !== 'all' || freeOnly;
  const reset = () => {
    setQ('');
    setLevel('all');
    setFormats([]);
    setMode('all');
    setFreeOnly(false);
  };

  return (
    <>
      <div className="rounded-3xl bg-blue-25 p-5 sm:p-7">
        <label className="relative block">
          <span className="sr-only">Search tournaments</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-navy-900/40" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, format or time zone…"
            className="w-full rounded-2xl border border-navy-900/15 bg-white py-3.5 pr-4 pl-12 text-base text-ink outline-none focus:border-blue focus:ring-2 focus:ring-blue/15"
          />
        </label>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              ['all', 'All levels'],
              ['school', 'Schools'],
              ['university', 'University'],
            ] as const
          ).map(([v, l]) => (
            <button key={v} type="button" aria-pressed={level === v} onClick={() => setLevel(v)} className={chip(level === v)}>
              {l}
            </button>
          ))}
          <span className="mx-1 hidden h-6 w-px bg-navy-900/15 sm:block" />
          {FORMATS.map((f) => {
            const on = formats.includes(f);
            return (
              <button
                key={f}
                type="button"
                aria-pressed={on}
                onClick={() => setFormats((c) => (on ? c.filter((x) => x !== f) : [...c, f]))}
                className={chip(on)}
              >
                {f === 'Other' ? 'Other formats' : f}
              </button>
            );
          })}
          <span className="mx-1 hidden h-6 w-px bg-navy-900/15 sm:block" />
          {(
            [
              ['all', 'Online & in person'],
              ['online', 'Online'],
              ['in-person', 'In person'],
            ] as const
          ).map(([v, l]) => (
            <button key={v} type="button" aria-pressed={mode === v} onClick={() => setMode(v)} className={chip(mode === v)}>
              {l}
            </button>
          ))}
          <button type="button" aria-pressed={freeOnly} onClick={() => setFreeOnly((f) => !f)} className={chip(freeOnly)}>
            Free entry
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-navy-900/65">
          <span>
            <strong className="text-ink">{filtered.length}</strong> upcoming tournament{filtered.length === 1 ? '' : 's'}
          </span>
          {active ? (
            <button type="button" onClick={reset} className="inline-flex cursor-pointer items-center gap-1 font-semibold text-blue">
              <X className="h-4 w-4" /> Clear filters
            </button>
          ) : null}
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="mt-12 text-center text-navy-900/65">No tournaments match these filters.</p>
      ) : (
        groups.map(([key, list]) => (
          <section key={key} className="mt-12" aria-labelledby={`m-${key}`}>
            <h2 id={`m-${key}`} className="flex items-baseline gap-3 text-2xl font-bold tracking-tight text-ink">
              {monthLabel(key)}
              <span className="font-mono text-xs font-semibold tracking-widest text-navy-900/45 uppercase">{list.length} events</span>
            </h2>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {list.map((t) => (
                <TournamentCard key={t.id} t={t} today={today} />
              ))}
            </div>
          </section>
        ))
      )}
    </>
  );
}

function TournamentCard({ t, today }: { t: Tournament; today: string }) {
  const live = t.start && t.end && t.start <= today && today <= t.end;
  const [, m, d] = (t.start ?? '').split('-').map(Number);
  const details = [
    ['Fees', t.fees],
    ['Judge rule', t.judgeRule],
    ['Team cap', t.teamCap],
    ['Status', t.profit],
  ].filter(([, v]) => v && !/^(tba|tbd|n\/?a|\?)$/i.test(v.trim()));

  return (
    <article
      className={`flex flex-col rounded-3xl border bg-white p-5 shadow-[0_1px_0_rgba(10,27,51,0.04)] transition hover:shadow-lg sm:p-6 ${
        t.featured ? 'border-blue/40 ring-4 ring-blue/[0.06] hover:border-blue/60' : 'border-navy-900/10 hover:border-blue/30'
      }`}
    >
      <div className="flex gap-4">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-blue-25 text-center">
          {t.start ? (
            <div>
              <div className="font-mono text-[11px] font-semibold tracking-widest text-blue uppercase">{SHORT[m - 1]}</div>
              <div className="text-2xl leading-none font-bold text-ink">{d}</div>
            </div>
          ) : (
            <CalendarDays className="h-6 w-6 text-blue" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {t.featured && <span className="rounded-full bg-blue px-2 py-0.5 text-[11px] font-bold text-white">★ eldr. pick</span>}
            {live && <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase">Happening now</span>}
            <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-white">{t.format === 'Other' ? t.formatLabel.slice(0, 24) : t.format}</span>
            <span className="rounded-full bg-blue-25 px-2 py-0.5 text-[11px] font-semibold text-blue">{t.level === 'school' ? 'Schools' : 'University'}</span>
            {t.free && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">Free</span>}
          </div>
          <h3 className="mt-1.5 text-lg leading-snug font-bold text-ink">{t.name}</h3>
          <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-navy-900/65">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" /> {t.dateLabel}
            </span>
            <span className="inline-flex items-center gap-1">
              {t.mode === 'in-person' ? <MapPin className="h-3.5 w-3.5" /> : <Globe2 className="h-3.5 w-3.5" />} {t.modeLabel}
            </span>
            {t.timezone && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {t.timezone}
              </span>
            )}
          </p>
        </div>
      </div>

      {details.length > 0 && (
        <details className="group mt-4 rounded-2xl bg-ice/60 px-4 py-2.5 text-sm">
          <summary className="cursor-pointer list-none font-semibold text-navy-900/75 [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Fees & rules ▾</span>
            <span className="hidden group-open:inline">Hide details ▴</span>
          </summary>
          <dl className="mt-2 space-y-2">
            {details.map(([k, v]) => (
              <div key={k}>
                <dt className="font-mono text-[11px] font-semibold tracking-widest text-navy-900/50 uppercase">{k}</dt>
                <dd className="whitespace-pre-line text-navy-900/85">{v}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        {t.regLinks.map((l) => (
          <a
            key={l.url}
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-blue px-4 py-2 text-sm font-semibold text-white hover:bg-[#0058ad]"
          >
            {/^(registration form|reg link|link)$/i.test(l.label) ? 'Register' : l.label} <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        ))}
        {!t.regLinks.length && <span className="rounded-full bg-navy-900/5 px-4 py-2 text-sm font-semibold text-navy-900/55">Registration: {t.regNote || 'TBA'}</span>}
        {t.infoLinks
          .filter((l) => !t.regLinks.some((r) => r.url === l.url))
          .map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-navy-900/15 px-4 py-2 text-sm font-semibold text-ink hover:border-navy-900/40"
            >
              {l.label === "Link" ? "More info" : l.label} <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ))}
        {!t.infoLinks.length && t.infoNote && <span className="self-center text-xs text-navy-900/55">Info: {t.infoNote.slice(0, 80)}</span>}
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
function Archive({ entries }: { entries: ArchiveEntry[] }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [limit, setLimit] = useState(60);
  const cats = useMemo(() => [...new Set(entries.map((e) => e.category))], [entries]);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return entries.filter((e) => (cat === 'all' || e.category === cat) && (!needle || `${e.name} ${e.format}`.toLowerCase().includes(needle)));
  }, [entries, q, cat]);

  return (
    <>
      <div className="rounded-3xl bg-blue-25 p-5 sm:p-7">
        <p className="text-sm text-navy-900/70">
          Draws, results, speaker tabs and motions from past tournaments — open any tab to see how rounds went.
        </p>
        <label className="relative mt-4 block">
          <span className="sr-only">Search past tournaments</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-navy-900/40" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setLimit(60);
            }}
            placeholder="Search past tournaments…"
            className="w-full rounded-2xl border border-navy-900/15 bg-white py-3.5 pr-4 pl-12 text-base text-ink outline-none focus:border-blue focus:ring-2 focus:ring-blue/15"
          />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          {['all', ...cats].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => {
                setCat(c);
                setLimit(60);
              }}
              className={chip(cat === c)}
            >
              {c === 'all' ? 'All' : c}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-navy-900/65">
          <strong className="text-ink">{filtered.length}</strong> tournaments
        </p>
      </div>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.slice(0, limit).map((e) => (
          <li key={e.url}>
            <a
              href={e.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full items-start gap-3 rounded-2xl border border-navy-900/10 bg-white p-4 transition hover:border-blue/40 hover:shadow-md"
            >
              <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-blue" />
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-semibold text-ink group-hover:text-blue">{e.name}</span>
                <span className="mt-0.5 block text-xs text-navy-900/55">
                  {[e.category, e.format, e.date].filter(Boolean).join(' · ')}
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-navy-900/35 group-hover:text-blue" />
            </a>
          </li>
        ))}
      </ul>
      {filtered.length > limit && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setLimit((l) => l + 120)}
            className="cursor-pointer rounded-full border border-navy-900/15 px-6 py-2.5 text-sm font-semibold text-ink hover:border-navy-900/40"
          >
            Show more ({filtered.length - limit} left)
          </button>
        </div>
      )}
    </>
  );
}
