import { Dices, Search } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Container, PageHero } from '@/components/ui';
import { MOTION_FORMATS, MOTION_LEVELS, MOTION_TOPICS, MOTION_TYPES } from '@/lib/motions';
import { createPublicClient } from '@/lib/supabase/public';

export const metadata: Metadata = {
  title: 'Motion Bank — Debate Motions by Year, Format & Topic',
  description:
    'Search debate motions from WSDC, BP and AP tournaments by keyword, year, format, topic and motion type — with info slides and tournament credits.',
  alternates: { canonical: '/motions' },
};

const PAGE_SIZE = 30;
const THIS_YEAR = new Date().getFullYear();

type SP = Record<string, string | string[] | undefined>;
type Row = {
  id: string;
  text: string;
  info_slide: string | null;
  round: string | null;
  topics: string[];
  motion_type: string | null;
  year: number | null;
  format: string | null;
  level: string | null;
  motion_tournaments: { name: string; tab_url: string | null } | null;
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
const many = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

const selectCls =
  'mt-1 w-full rounded-xl border border-navy-900/15 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-blue focus:ring-2 focus:ring-blue/15';

export default async function MotionsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = one(sp.q).slice(0, 120);
  const from = Number.parseInt(one(sp.from), 10) || null;
  const to = Number.parseInt(one(sp.to), 10) || null;
  const formats = many(sp.format).filter((f) => MOTION_FORMATS.includes(f as never));
  const level = one(sp.level);
  const type = one(sp.type);
  const topic = one(sp.topic);
  const tournament = one(sp.tournament).replace(/[%,()]/g, '').slice(0, 80);
  const infoOnly = one(sp.info) === '1';
  const sort = one(sp.sort) === 'old' ? 'old' : 'new';
  const page = Math.max(1, Number.parseInt(one(sp.page), 10) || 1);

  const db = createPublicClient();
  let rows: Row[] = [];
  let total = 0;
  let configured = true;
  if (!db) {
    configured = false;
  } else {
    let query = db
      .from('motions')
      .select(
        `id, text, info_slide, round, topics, motion_type, year, format, level, motion_tournaments${tournament ? '!inner' : ''}(name, tab_url)`,
        { count: 'exact' }
      )
      .eq('status', 'published');
    if (q) query = query.textSearch('search', q, { type: 'websearch', config: 'english' });
    if (from) query = query.gte('year', from);
    if (to) query = query.lte('year', to);
    if (formats.length) query = query.in('format', formats);
    if (level) query = query.eq('level', level);
    if (type) query = query.eq('motion_type', type);
    if (topic) query = query.contains('topics', [topic]);
    if (infoOnly) query = query.not('info_slide', 'is', null);
    if (tournament) query = query.ilike('motion_tournaments.name', `%${tournament}%`);
    query = query
      .order('year', { ascending: sort === 'old', nullsFirst: false })
      .order('round_seq', { ascending: true, nullsFirst: false })
      .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
    const res = await query;
    rows = (res.data ?? []) as unknown as Row[];
    total = res.count ?? 0;
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) for (const x of many(v)) p.append(k, x);
    for (const [k, v] of Object.entries(patch)) {
      p.delete(k);
      if (v) p.set(k, v);
    }
    if (!('page' in patch)) p.delete('page');
    const s = p.toString();
    return `/motions${s ? `?${s}` : ''}`;
  };
  const activeFilters = [q, from, to, formats.length, level, type, topic, tournament, infoOnly].some(Boolean);

  return (
    <>
      <PageHero
        eyebrow="Motion bank"
        title="Every motion, one search away."
        description="Search tournament motions by keyword, year, format, topic and motion type — with info slides and a credit to every tournament."
      >
        <Link href="/motions/random" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-xs font-bold tracking-[0.04em] text-ink uppercase hover:bg-blue-100">
          <Dices className="h-4 w-4" /> Random motion
        </Link>
      </PageHero>

      <section className="py-12 sm:py-16">
        <Container>
          {/* Filters — a plain GET form: shareable URLs, works without JS */}
          <form action="/motions" className="rounded-3xl bg-blue-25 p-5 sm:p-7">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-navy-900/40" />
              <label htmlFor="mq" className="sr-only">
                Search motions
              </label>
              <input
                id="mq"
                name="q"
                defaultValue={q}
                placeholder='Search motions — try "social media", "UBI" or "-china" to exclude'
                className="w-full rounded-2xl border border-navy-900/10 bg-white py-4 pr-32 pl-12 text-base text-ink shadow-sm outline-none focus:border-blue focus:ring-2 focus:ring-blue/15"
              />
              <button type="submit" className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-blue">
                Search
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
              <div>
                <label htmlFor="mfrom" className="text-xs font-semibold text-navy-900/70">From year</label>
                <input id="mfrom" name="from" type="number" min={1980} max={THIS_YEAR} defaultValue={from ?? ''} placeholder="1994" className={selectCls} />
              </div>
              <div>
                <label htmlFor="mto" className="text-xs font-semibold text-navy-900/70">To year</label>
                <input id="mto" name="to" type="number" min={1980} max={THIS_YEAR} defaultValue={to ?? ''} placeholder={String(THIS_YEAR)} className={selectCls} />
              </div>
              <div>
                <label htmlFor="mlevel" className="text-xs font-semibold text-navy-900/70">Level</label>
                <select id="mlevel" name="level" defaultValue={level} className={selectCls}>
                  <option value="">Any</option>
                  {MOTION_LEVELS.map((l) => (
                    <option key={l.value} value={l.value}>{l.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="mtype" className="text-xs font-semibold text-navy-900/70">Motion type</label>
                <select id="mtype" name="type" defaultValue={type} className={selectCls}>
                  <option value="">Any</option>
                  {MOTION_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.value === 'Other' ? 'Other' : t.value}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="mtopic" className="text-xs font-semibold text-navy-900/70">Topic</label>
                <select id="mtopic" name="topic" defaultValue={topic} className={selectCls}>
                  <option value="">Any</option>
                  {MOTION_TOPICS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="mtour" className="text-xs font-semibold text-navy-900/70">Tournament</label>
                <input id="mtour" name="tournament" defaultValue={tournament} placeholder="e.g. WUDC" className={selectCls} />
              </div>
              <div>
                <label htmlFor="msort" className="text-xs font-semibold text-navy-900/70">Sort</label>
                <select id="msort" name="sort" defaultValue={sort} className={selectCls}>
                  <option value="new">Newest first</option>
                  <option value="old">Oldest first</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-navy-900/70">Format:</span>
              {MOTION_FORMATS.map((f) => (
                <label key={f} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-navy-900/10 bg-white px-3 py-1.5 text-sm font-semibold has-checked:border-ink has-checked:bg-ink has-checked:text-white">
                  <input type="checkbox" name="format" value={f} defaultChecked={formats.includes(f)} className="sr-only" />
                  {f}
                </label>
              ))}
              <label className="ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-navy-900/10 bg-white px-3 py-1.5 text-sm font-semibold has-checked:border-ink has-checked:bg-ink has-checked:text-white">
                <input type="checkbox" name="info" value="1" defaultChecked={infoOnly} className="sr-only" />
                Has info slide
              </label>
              <div className="ml-auto flex gap-2">
                {activeFilters && (
                  <Link href="/motions" className="rounded-xl px-4 py-2 text-sm font-semibold text-navy-900/70 hover:text-ink">
                    Clear all
                  </Link>
                )}
                <button type="submit" className="cursor-pointer rounded-xl bg-blue px-5 py-2 text-sm font-bold text-white hover:bg-blue-dark">
                  Apply filters
                </button>
              </div>
            </div>
          </form>

          {/* Topic quick-picks */}
          <div className="mt-6 flex flex-wrap gap-2" aria-label="Browse by topic">
            {MOTION_TOPICS.map((t) => (
              <Link
                key={t}
                href={href({ topic: topic === t ? null : t })}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                  topic === t ? 'bg-blue text-white hover:text-white' : 'bg-blue-25 text-navy-900/80 hover:bg-blue-50 hover:text-ink'
                }`}
              >
                {t}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-baseline justify-between gap-3">
            <p className="text-sm text-navy-900/70">
              {configured ? (
                <>
                  <strong className="text-ink tabular-nums">{total.toLocaleString('en-IN')}</strong> motion{total === 1 ? '' : 's'}
                  {activeFilters ? ' match' : ' in the bank'}
                </>
              ) : (
                'The motion bank will appear here once the database is connected.'
              )}
            </p>
            {pages > 1 && (
              <p className="text-sm text-navy-900/60">
                Page {page} of {pages.toLocaleString('en-IN')}
              </p>
            )}
          </div>

          <ul className="mt-4 space-y-3">
            {rows.map((m) => (
              <li key={m.id} className="rounded-2xl border border-navy-900/10 bg-white p-5 transition-colors hover:border-blue/40 sm:p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {m.format && <span className="rounded-md bg-ink px-2 py-0.5 font-mono font-semibold text-white">{m.format}</span>}
                  {m.motion_type && m.motion_type !== 'Other' && (
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono font-semibold text-blue">{m.motion_type}</span>
                  )}
                  <span className="font-semibold text-navy-900/80">
                    {m.motion_tournaments?.name ?? 'Unknown tournament'}
                    {m.year ? ` · ${m.year}` : ''}
                    {m.round ? ` · ${m.round}` : ''}
                  </span>
                </div>
                <Link href={`/motions/${m.id}`} className="mt-2.5 block text-lg leading-snug font-bold text-ink hover:text-blue sm:text-xl">
                  {m.text}
                </Link>
                {m.info_slide && (
                  <details className="group mt-3">
                    <summary className="cursor-pointer list-none text-sm font-semibold text-blue [&::-webkit-details-marker]:hidden">
                      <span className="group-open:hidden">Show info slide ›</span>
                      <span className="hidden group-open:inline">Hide info slide</span>
                    </summary>
                    <p className="mt-2 rounded-xl bg-blue-25 p-4 text-sm leading-relaxed whitespace-pre-line text-navy-900/85">{m.info_slide}</p>
                  </details>
                )}
                {m.topics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {m.topics.map((t) => (
                      <Link key={t} href={href({ topic: t })} className="rounded-full bg-blue-25 px-2.5 py-0.5 text-xs font-semibold text-navy-900/70 hover:text-blue">
                        {t}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            ))}
            {configured && rows.length === 0 && (
              <li className="rounded-2xl border border-dashed border-navy-900/20 p-10 text-center text-navy-900/70">
                No motions match those filters. Try a broader search.
              </li>
            )}
          </ul>

          {pages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
              {page > 1 && (
                <Link href={href({ page: String(page - 1) })} className="rounded-xl border border-navy-900/15 px-4 py-2 text-sm font-semibold text-ink hover:border-ink">
                  ← Previous
                </Link>
              )}
              <span className="px-3 text-sm text-navy-900/60 tabular-nums">
                {page} / {pages}
              </span>
              {page < pages && (
                <Link href={href({ page: String(page + 1) })} className="rounded-xl border border-navy-900/15 px-4 py-2 text-sm font-semibold text-ink hover:border-ink">
                  Next →
                </Link>
              )}
            </nav>
          )}

          <p className="mt-10 text-center text-xs text-navy-900/55">
            Motions are credited to the tournaments that set them. Tournament organisers can request a correction or removal at
            eldr.debate@gmail.com.
          </p>
        </Container>
      </section>
    </>
  );
}
