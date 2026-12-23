import { EyeOff, ExternalLink, Pencil, RefreshCw, Search, Star, Trash2, Undo2 } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { adminButton, Badge, Card, EmptyState, Field, inputClass, PageHeader, StatTile } from '@/components/admin/ui';
import {
  deleteCustomTournament,
  hideTournament,
  saveCustomTournament,
  syncTournaments,
  unhideTournament,
} from '@/lib/actions/admin/tournaments';
import { requireAdmin } from '@/lib/auth';
import { formatDateRange, getTournamentOverrides } from '@/lib/tournament-listing';
import { getTournaments, TOURNAMENT_SHEET_URL } from '@/lib/tournaments';

export const metadata: Metadata = { title: 'Tournaments' };
export const dynamic = 'force-dynamic';

const LIST_LIMIT = 60;

export default async function AdminTournamentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; level?: string; edit?: string; saved?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? '').trim().toLowerCase().slice(0, 80);
  const level = sp.level === 'school' || sp.level === 'university' ? sp.level : '';

  const [{ tournaments, ok }, overrides] = await Promise.all([getTournaments(), getTournamentOverrides()]);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const upcoming = tournaments.filter((t) => (t.end ?? t.start ?? `${t.monthKey}-31`) >= today);
  const hiddenSet = new Set(overrides.hidden);
  const visibleSheet = upcoming.filter((t) => !hiddenSet.has(t.id));
  const hiddenSheet = upcoming.filter((t) => hiddenSet.has(t.id));
  const matches = visibleSheet.filter(
    (t) => (!level || t.level === level) && (!q || `${t.name} ${t.formatLabel} ${t.modeLabel}`.toLowerCase().includes(q)),
  );
  const custom = [...overrides.custom].sort((a, b) => a.start.localeCompare(b.start));
  const editing = sp.edit ? custom.find((c) => c.id === sp.edit) : undefined;

  return (
    <>
      <PageHeader
        title="Tournaments"
        description="The public Tournaments page lists the Official Global Debating Spreadsheet automatically. Here you can add your own tournaments, feature them, and hide any spreadsheet listing you don’t want on the site."
        actions={
          <>
            <form action={syncTournaments}>
              <SubmitButton variant="secondary">
                <RefreshCw className="h-4 w-4" /> Sync now
              </SubmitButton>
            </form>
            <a href={TOURNAMENT_SHEET_URL} target="_blank" rel="noreferrer" className={adminButton('secondary')}>
              <ExternalLink className="h-4 w-4" /> Spreadsheet
            </a>
            <Link href="/tournaments" target="_blank" className={adminButton('secondary')}>
              <ExternalLink className="h-4 w-4" /> Public page
            </Link>
          </>
        }
      />

      {sp.saved && (
        <p role="status" className="mb-6 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          Saved — it’s live on the Tournaments page.
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="On the site" value={visibleSheet.length + custom.filter((c) => (c.end ?? c.start) >= today).length} hint="Upcoming, after your changes" />
        <StatTile label="Added by you" value={custom.length} />
        <StatTile label="Hidden from sheet" value={hiddenSheet.length} />
        <StatTile label="Spreadsheet" value={ok ? 'Connected' : 'Offline'} hint={ok ? 'Refreshes every 30 min' : 'Showing your own list only'} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* ------------------------------------------------------------ Add / edit */}
        <Card title={editing ? 'Edit tournament' : 'Add a tournament'} className="xl:col-span-2" action={editing && <Link href="/admin/tournaments" className="text-sm font-semibold text-blue">Cancel</Link>}>
          <form action={saveCustomTournament} className="space-y-4" key={editing?.id ?? 'new'}>
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Field label="Tournament name" htmlFor="ct-name">
              <input id="ct-name" name="name" required defaultValue={editing?.name} placeholder="e.g. eldr. Junior Open 2027" className={inputClass} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Starts" htmlFor="ct-start">
                <input id="ct-start" name="start" type="date" required defaultValue={editing?.start} className={inputClass} />
              </Field>
              <Field label="Ends (optional)" htmlFor="ct-end">
                <input id="ct-end" name="end" type="date" defaultValue={editing?.end ?? ''} className={inputClass} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Level" htmlFor="ct-level">
                <select id="ct-level" name="level" defaultValue={editing?.level ?? 'school'} className={inputClass}>
                  <option value="school">Schools</option>
                  <option value="university">University</option>
                </select>
              </Field>
              <Field label="Format" htmlFor="ct-format">
                <select id="ct-format" name="format" defaultValue={editing?.format ?? 'WSDC'} className={inputClass}>
                  <option value="WSDC">WSDC</option>
                  <option value="BP">BP</option>
                  <option value="AP">AP</option>
                  <option value="Other">Other</option>
                </select>
              </Field>
            </div>
            <Field label="Format name (if Other)" htmlFor="ct-flabel" hint="e.g. Public speaking, MUN, Parliamentary">
              <input id="ct-flabel" name="format_label" defaultValue={editing?.format === 'Other' ? editing.formatLabel : ''} className={inputClass} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Where" htmlFor="ct-mode">
                <select id="ct-mode" name="mode" defaultValue={editing?.mode ?? 'online'} className={inputClass}>
                  <option value="online">Online</option>
                  <option value="in-person">In person</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </Field>
              <Field label="Time zone" htmlFor="ct-tz">
                <input id="ct-tz" name="timezone" defaultValue={editing?.timezone ?? 'GMT +5:30'} className={inputClass} />
              </Field>
            </div>
            <Field label="City / venue (for in person)" htmlFor="ct-loc">
              <input id="ct-loc" name="location" defaultValue={editing?.location} placeholder="e.g. New Delhi" className={inputClass} />
            </Field>
            <Field label="Registration link" htmlFor="ct-reg">
              <input id="ct-reg" name="reg_url" type="url" defaultValue={editing?.regUrl} placeholder="https://forms.gle/…" className={inputClass} />
            </Field>
            <Field label="Info link (optional)" htmlFor="ct-info" hint="Instagram, invite PDF, website…">
              <input id="ct-info" name="info_url" type="url" defaultValue={editing?.infoUrl} placeholder="https://…" className={inputClass} />
            </Field>
            <Field label="Fees (optional)" htmlFor="ct-fees" hint="Write “Free” to show the Free badge.">
              <input id="ct-fees" name="fees" defaultValue={editing?.fees} placeholder="e.g. ₹1,500 per team" className={inputClass} />
            </Field>
            <Field label="Short note (optional)" htmlFor="ct-note">
              <input id="ct-note" name="note" defaultValue={editing?.note} placeholder="e.g. Open to all eldr. students" className={inputClass} />
            </Field>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-navy-900/10 bg-ice/60 p-3.5">
              <input type="checkbox" name="featured" defaultChecked={editing?.featured ?? true} className="mt-0.5 h-4 w-4 accent-[#0068cc]" />
              <span className="text-sm">
                <span className="font-semibold text-ink">Feature as an “eldr. pick”</span>
                <span className="block text-navy-900/60">Shown first in its month with a highlight badge.</span>
              </span>
            </label>
            <SubmitButton className="w-full py-2.5">{editing ? 'Save changes' : 'Add to Tournaments page'}</SubmitButton>
          </form>
        </Card>

        {/* ------------------------------------------------------------ Your tournaments */}
        <Card title={`Your tournaments (${custom.length})`} className="xl:col-span-3">
          {custom.length === 0 ? (
            <EmptyState title="Nothing added yet">Tournaments you add appear here and on the public page.</EmptyState>
          ) : (
            <ul className="divide-y divide-navy-900/[0.06]">
              {custom.map((c) => {
                const past = (c.end ?? c.start) < today;
                return (
                  <li key={c.id} className="flex flex-wrap items-center gap-3 py-3.5">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                        {c.name}
                        {c.featured && (
                          <Badge tone="blue">
                            <Star className="mr-1 h-3 w-3" /> eldr. pick
                          </Badge>
                        )}
                        {past && <Badge tone="gray">Finished</Badge>}
                      </p>
                      <p className="mt-0.5 text-sm text-navy-900/60">
                        {formatDateRange(c.start, c.end)} · {c.format === 'Other' ? c.formatLabel : c.format} · {c.level === 'school' ? 'Schools' : 'University'} ·{' '}
                        {c.mode === 'online' ? 'Online' : c.location || c.mode}
                      </p>
                    </div>
                    <Link href={`/admin/tournaments?edit=${c.id}`} className={adminButton('secondary', 'py-1.5')}>
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Link>
                    <form action={deleteCustomTournament}>
                      <input type="hidden" name="id" value={c.id} />
                      <SubmitButton variant="danger" className="py-1.5" confirm={`Remove “${c.name}” from the site?`}>
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </SubmitButton>
                    </form>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {/* -------------------------------------------------------------- From the spreadsheet */}
      <Card title={`From the spreadsheet (${visibleSheet.length} upcoming)`} className="mt-6">
        <form className="mb-4 grid gap-2 sm:grid-cols-[1fr_180px_auto] sm:items-center [&_input]:mt-0 [&_select]:mt-0" role="search">
          <label className="relative">
            <span className="sr-only">Search spreadsheet tournaments</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-900/40" />
            <input name="q" defaultValue={sp.q} placeholder="Search to find one to hide…" className={`${inputClass} pl-9`} />
          </label>
          <select name="level" defaultValue={level} className={inputClass} aria-label="Level">
            <option value="">All levels</option>
            <option value="school">Schools</option>
            <option value="university">University</option>
          </select>
          <button type="submit" className={adminButton('secondary')}>
            Search
          </button>
        </form>

        {matches.length === 0 ? (
          <p className="py-6 text-center text-sm text-navy-900/60">{ok ? 'No spreadsheet tournaments match.' : 'The spreadsheet can’t be reached right now.'}</p>
        ) : (
          <ul className="divide-y divide-navy-900/[0.06]">
            {matches.slice(0, LIST_LIMIT).map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ink">{t.name}</p>
                  <p className="text-sm text-navy-900/55">
                    {t.dateLabel} · {t.format === 'Other' ? t.formatLabel : t.format} · {t.level === 'school' ? 'Schools' : 'University'} · {t.modeLabel}
                  </p>
                </div>
                <form action={hideTournament}>
                  <input type="hidden" name="id" value={t.id} />
                  <SubmitButton variant="ghost" className="py-1.5">
                    <EyeOff className="h-3.5 w-3.5" /> Hide from site
                  </SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        )}
        {matches.length > LIST_LIMIT && (
          <p className="mt-3 text-sm text-navy-900/55">Showing {LIST_LIMIT} of {matches.length} — search to narrow it down.</p>
        )}
      </Card>

      {hiddenSheet.length > 0 && (
        <Card title={`Hidden from the site (${hiddenSheet.length})`} className="mt-6">
          <ul className="divide-y divide-navy-900/[0.06]">
            {hiddenSheet.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-navy-900/60 line-through decoration-navy-900/30">{t.name}</p>
                  <p className="text-sm text-navy-900/45">{t.dateLabel}</p>
                </div>
                <form action={unhideTournament}>
                  <input type="hidden" name="id" value={t.id} />
                  <SubmitButton variant="secondary" className="py-1.5">
                    <Undo2 className="h-3.5 w-3.5" /> Show again
                  </SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
