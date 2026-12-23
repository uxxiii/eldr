import { ExternalLink, RefreshCw } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Badge, Card, PageHeader } from '@/components/admin/ui';
import { syncTournaments } from '@/lib/actions/admin/tournaments';
import { requireAdmin } from '@/lib/auth';
import { getTournamentArchive, getTournaments, TOURNAMENT_SHEET_URL } from '@/lib/tournaments';

export const metadata: Metadata = { title: 'Tournaments' };
export const dynamic = 'force-dynamic';

export default async function AdminTournamentsPage() {
  await requireAdmin();
  const [{ tournaments, ok }, archive] = await Promise.all([getTournaments(), getTournamentArchive()]);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const upcoming = tournaments.filter((t) => (t.end ?? t.start ?? `${t.monthKey}-31`) >= today);
  const noDate = upcoming.filter((t) => !t.start);
  const noLink = upcoming.filter((t) => !t.regLinks.length);
  const count = (pred: (t: (typeof upcoming)[number]) => boolean) => upcoming.filter(pred).length;

  return (
    <>
      <PageHeader
        title="Tournaments"
        description="The public Tournaments page reads the Official Global Debating Spreadsheet directly and refreshes every 30 minutes. Nothing to enter here — edit the sheet, or press Sync now to pull changes immediately."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title="Sync status" className="xl:col-span-1">
          <p className="text-sm">
            Spreadsheet: {ok ? <Badge tone="green">Connected</Badge> : <Badge tone="red">Can’t reach it</Badge>}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            {[
              ['Upcoming', upcoming.length],
              ['Schools', count((t) => t.level === 'school')],
              ['University', count((t) => t.level === 'university')],
              ['Online', count((t) => t.mode === 'online')],
              ['Past tabs', archive.length],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-ice p-3">
                <dt className="text-xs font-medium text-navy-900/55">{k}</dt>
                <dd className="text-xl font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <form action={syncTournaments} className="mt-5">
            <SubmitButton>
              <RefreshCw className="h-4 w-4" /> Sync now
            </SubmitButton>
          </form>
          <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
            <a href={TOURNAMENT_SHEET_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline">
              Open spreadsheet <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link href="/tournaments" target="_blank" className="inline-flex items-center gap-1 underline">
              View public page <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Card>

        <Card title="Rows worth a look" className="xl:col-span-2">
          <p className="text-sm text-navy-900/70">
            These still show on the site, but the sheet is missing something. They’re usually fixed by the organisers as dates firm up.
          </p>
          <h3 className="mt-4 text-sm font-semibold">No readable date ({noDate.length})</h3>
          <ul className="mt-1 space-y-1 text-sm text-navy-900/75">
            {noDate.slice(0, 12).map((t) => (
              <li key={t.id}>
                {t.name} — <span className="text-navy-900/55">“{t.dateLabel}”</span>
              </li>
            ))}
            {!noDate.length && <li className="text-navy-900/55">None 🎉</li>}
          </ul>
          <h3 className="mt-4 text-sm font-semibold">No registration link yet ({noLink.length})</h3>
          <ul className="mt-1 space-y-1 text-sm text-navy-900/75">
            {noLink.slice(0, 12).map((t) => (
              <li key={t.id}>
                {t.name} <span className="text-navy-900/55">· {t.dateLabel}</span>
              </li>
            ))}
            {noLink.length > 12 && <li className="text-navy-900/55">…and {noLink.length - 12} more</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
