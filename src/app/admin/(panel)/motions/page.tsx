import { ExternalLink, Search } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CsvImporter, TabbycatImporter } from '@/components/admin/MotionImporters';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { adminButton, Badge, Card, Field, inputClass, PageHeader, StatTile } from '@/components/admin/ui';
import { cn } from '@/components/ui';
import { addMotion, deleteMotion, saveMotion } from '@/lib/actions/admin/motions';
import { requireAdmin } from '@/lib/auth';
import { MOTION_FORMATS, MOTION_TOPICS } from '@/lib/motions';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Motion bank' };

type Row = {
  id: string;
  text: string;
  info_slide: string | null;
  round: string | null;
  topics: string[];
  year: number | null;
  format: string | null;
  status: string;
  motion_tournaments: { name: string } | null;
};

export default async function AdminMotionsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? '').slice(0, 120);
  const page = Math.max(1, Number.parseInt(sp.page ?? '1', 10) || 1);
  const db = await createSessionClient();

  // Newest motions first (by year), then most recently added. Only count matches when searching —
  // without a search the total below is the same number, so we skip a second full count.
  let list = db
    .from('motions')
    .select('id, text, info_slide, round, topics, year, format, status, motion_tournaments(name)', q ? { count: 'exact' } : undefined)
    .order('year', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .range((page - 1) * 25, page * 25 - 1);
  if (q) list = list.textSearch('search', q, { type: 'websearch', config: 'english' });

  const [listRes, total, tournaments, oldest, newest] = await Promise.all([
    list,
    db.from('motions').select('id', { count: 'exact', head: true }),
    db.from('motion_tournaments').select('id', { count: 'exact', head: true }),
    db.from('motions').select('year').not('year', 'is', null).order('year').limit(1).maybeSingle(),
    db.from('motions').select('year').not('year', 'is', null).order('year', { ascending: false }).limit(1).maybeSingle(),
  ]);
  const rows = (listRes.data ?? []) as unknown as Row[];
  const shown = q ? (listRes.count ?? 0) : (total.count ?? 0);

  return (
    <>
      <PageHeader
        title="Motion bank"
        description="Import motions that tournaments have published, add your own, and edit what appears on /motions."
        actions={
          <a href="/motions" target="_blank" rel="noreferrer" className={adminButton('secondary')}>
            <ExternalLink className="h-4 w-4" /> View public page
          </a>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Motions" value={(total.count ?? 0).toLocaleString('en-IN')} />
        <StatTile label="Tournaments" value={(tournaments.count ?? 0).toLocaleString('en-IN')} />
        <StatTile label="Years covered" value={oldest.data?.year ? `${oldest.data.year}–${newest.data?.year ?? ''}` : '—'} />
        <StatTile label="Public page" value="Live" hint="Search, filters & random motion on /motions" href="/motions" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Import from tab sites (Tabbycat / Calico)">
          <TabbycatImporter />
        </Card>
        <div className="space-y-6">
          <Card title="Import CSV">
            <CsvImporter />
          </Card>
          <Card title="Add one motion">
            <form action={addMotion} className="space-y-3">
              <Field label="Motion" htmlFor="am-text">
                <textarea id="am-text" name="text" required rows={2} placeholder="This House would…" className={inputClass} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Tournament" htmlFor="am-t">
                  <input id="am-t" name="tournament" required placeholder="eldr. Junior Bootcamp" className={inputClass} />
                </Field>
                <Field label="Year" htmlFor="am-y">
                  <input id="am-y" name="year" type="number" min={1980} max={2100} className={inputClass} />
                </Field>
                <Field label="Format" htmlFor="am-f">
                  <select id="am-f" name="format" className={inputClass}>
                    {MOTION_FORMATS.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Round" htmlFor="am-r">
                  <input id="am-r" name="round" placeholder="Round 1" className={inputClass} />
                </Field>
              </div>
              <Field label="Info slide (optional)" htmlFor="am-i">
                <textarea id="am-i" name="info_slide" rows={2} className={inputClass} />
              </Field>
              <SubmitButton>Add motion</SubmitButton>
            </form>
          </Card>
        </div>
      </div>

      <Card title={`Motions${q ? ` matching “${q}”` : ''} (${shown.toLocaleString('en-IN')})`} className="mt-6">
        <form action="/admin/motions" className="relative mb-4">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-900/40" />
          <label htmlFor="msearch" className="sr-only">
            Search
          </label>
          <input id="msearch" name="q" defaultValue={q} placeholder="Search motions" className={cn(inputClass, 'mt-0 pl-9')} />
        </form>
        <ul className="divide-y divide-navy-900/8">
          {rows.map((m) => (
            <li key={m.id} className="py-3">
              <details>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0">
                    <span className="block font-semibold">{m.text}</span>
                    <span className="text-xs text-navy-900/60">
                      {[m.motion_tournaments?.name, m.year, m.round, m.format].filter(Boolean).join(' · ')}
                      {m.topics.length ? ` · ${m.topics.join(', ')}` : ''}
                    </span>
                  </span>
                  {m.status === 'hidden' && <Badge tone="amber">Hidden</Badge>}
                </summary>
                <form action={saveMotion} className="mt-3 space-y-3 rounded-lg bg-ice p-4">
                  <input type="hidden" name="id" value={m.id} />
                  <Field label="Motion" htmlFor={`t-${m.id}`}>
                    <textarea id={`t-${m.id}`} name="text" rows={2} defaultValue={m.text} className={inputClass} />
                  </Field>
                  <Field label="Info slide" htmlFor={`i-${m.id}`}>
                    <textarea id={`i-${m.id}`} name="info_slide" rows={3} defaultValue={m.info_slide ?? ''} className={inputClass} />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Round" htmlFor={`r-${m.id}`}>
                      <input id={`r-${m.id}`} name="round" defaultValue={m.round ?? ''} className={inputClass} />
                    </Field>
                    <Field label="Visibility" htmlFor={`s-${m.id}`}>
                      <select id={`s-${m.id}`} name="status" defaultValue={m.status} className={inputClass}>
                        <option value="published">Published</option>
                        <option value="hidden">Hidden</option>
                      </select>
                    </Field>
                  </div>
                  <fieldset>
                    <legend className="text-sm font-semibold">Topics</legend>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {MOTION_TOPICS.map((t) => (
                        <label key={t} className="inline-flex items-center gap-1 rounded-md border border-navy-900/15 bg-white px-2 py-1 text-xs">
                          <input type="checkbox" name="topics" value={t} defaultChecked={m.topics.includes(t)} className="accent-navy-900" />
                          {t}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className="flex gap-2">
                    <SubmitButton>Save</SubmitButton>
                  </div>
                </form>
                <form action={deleteMotion} className="mt-2">
                  <input type="hidden" name="id" value={m.id} />
                  <SubmitButton variant="ghost" confirm="Delete this motion?">
                    Delete
                  </SubmitButton>
                </form>
              </details>
            </li>
          ))}
          {rows.length === 0 && <li className="py-6 text-center text-sm text-navy-900/60">No motions yet — import some above.</li>}
        </ul>
        {shown > 25 && (
          <div className="mt-4 flex justify-between text-sm">
            {page > 1 ? <Link className={adminButton('secondary')} href={`/admin/motions?q=${encodeURIComponent(q)}&page=${page - 1}`}>Previous</Link> : <span />}
            {page * 25 < shown && <Link className={adminButton('secondary')} href={`/admin/motions?q=${encodeURIComponent(q)}&page=${page + 1}`}>Next</Link>}
          </div>
        )}
      </Card>
    </>
  );
}
