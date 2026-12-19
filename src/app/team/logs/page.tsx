import { Pencil } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, Card, EmptyState, formatDate, PageHeader } from '@/components/admin/ui';
import { WorkLogForm } from '@/components/team/WorkLogForm';
import { cn } from '@/components/ui';
import { activityLabel, addDays, formatHours, istWeekStartDate, LOG_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Work log' };

type Log = {
  id: string;
  work_date: string;
  hours: number;
  activity: string;
  description: string;
  status: string;
  review_note: string | null;
  reviewed_by_name: string | null;
  batches: { name: string } | null;
};

export default async function MyLogsPage({ searchParams }: { searchParams: Promise<{ status?: string; logged?: string; updated?: string }> }) {
  const member = await requireMember();
  const sp = await searchParams;
  const status = LOG_STATUSES.some((s) => s.value === sp.status) ? sp.status : undefined;
  const db = await createSessionClient();

  let q = db
    .from('work_logs')
    .select('id, work_date, hours, activity, description, status, review_note, reviewed_by_name, batches(name)')
    .eq('user_id', member.userId)
    .gte('work_date', addDays(istWeekStartDate(), -7 * 11)) // last 12 weeks
    .order('work_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (status) q = q.eq('status', status);

  const [logsRes, batchesRes] = await Promise.all([
    q,
    member.isAdmin
      ? db.from('batches').select('id, name').neq('status', 'completed').order('name')
      : db.from('batches').select('id, name').eq('coach_id', member.userId).neq('status', 'completed').order('name'),
  ]);
  const logs = (logsRes.data ?? []) as unknown as Log[];

  // Group by IST week (Monday)
  const weeks = new Map<string, Log[]>();
  for (const l of logs) {
    const wk = istWeekStartDate(new Date(`${l.work_date}T06:30:00Z`));
    weeks.set(wk, [...(weeks.get(wk) ?? []), l]);
  }

  return (
    <>
      <PageHeader title="Work log" description="Log your hours; an admin approves them. Rejected entries can be fixed and resubmitted." />
      {(sp.logged || sp.updated) && (
        <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {sp.logged ? 'Work logged — waiting for approval.' : 'Entry updated and resubmitted.'}
        </p>
      )}

      <Card title="Log work" className="mb-6">
        <WorkLogForm batches={(batchesRes.data ?? []) as { id: string; name: string }[]} returnTo="logs" />
      </Card>

      <nav className="mb-4 flex gap-1" aria-label="Filter by status">
        {[{ value: undefined, label: 'All' }, ...LOG_STATUSES].map((t) => (
          <Link
            key={t.label}
            href={t.value ? `/team/logs?status=${t.value}` : '/team/logs'}
            className={cn('rounded-lg px-3 py-1.5 text-sm font-semibold', status === t.value ? 'bg-navy-900 text-white' : 'text-navy-900/70 hover:bg-white')}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {logs.length === 0 ? (
        <EmptyState title="No entries in the last 12 weeks" />
      ) : (
        <div className="space-y-6">
          {[...weeks.entries()].map(([wk, entries]) => {
            const total = entries.reduce((s, l) => s + Number(l.hours), 0);
            const approved = entries.filter((l) => l.status === 'approved').reduce((s, l) => s + Number(l.hours), 0);
            return (
              <section key={wk}>
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <h2 className="font-bold">Week of {formatDate(wk)}</h2>
                  <p className="text-sm text-navy-900/70 tabular-nums">
                    {formatHours(total)} logged · {formatHours(approved)} approved
                  </p>
                </div>
                <ul className="divide-y divide-navy-900/8 overflow-hidden rounded-xl border border-navy-900/12 bg-white">
                  {entries.map((l) => {
                    const meta = statusMeta(LOG_STATUSES, l.status);
                    const editable = l.status !== 'approved';
                    return (
                      <li key={l.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">
                            {formatDate(l.work_date)} · <span className="tabular-nums">{formatHours(Number(l.hours))}</span> · {activityLabel(l.activity)}
                            {l.batches && <span className="font-normal text-navy-900/60"> · {l.batches.name}</span>}
                          </p>
                          <p className="mt-0.5 text-sm whitespace-pre-wrap text-navy-900/75">{l.description}</p>
                          {l.status === 'rejected' && l.review_note && (
                            <p className="mt-1.5 rounded-md bg-red-50 px-2.5 py-1.5 text-sm text-red-900">
                              <strong>{l.reviewed_by_name ?? 'Admin'}:</strong> {l.review_note}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                          {editable && (
                            <Link href={`/team/logs/${l.id}`} className="rounded p-1 text-navy-900/60 hover:bg-navy-900/5 hover:text-ink" aria-label="Edit entry">
                              <Pencil className="h-4 w-4" />
                            </Link>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
