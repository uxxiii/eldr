import type { Metadata } from 'next';
import Link from 'next/link';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { adminButton, Badge, EmptyState, formatDate, inputClass, PageHeader, StatTile } from '@/components/admin/ui';
import { cn } from '@/components/ui';
import { approveWorkLogs, reviewWorkLog } from '@/lib/actions/admin/worklogs';
import { activityLabel, addDays, formatHours, istWeekStartDate, LOG_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Work logs' };

type Log = {
  id: string;
  user_id: string;
  work_date: string;
  hours: number;
  activity: string;
  description: string;
  status: string;
  review_note: string | null;
  reviewed_by_name: string | null;
  batches: { name: string } | null;
};

export default async function WorkLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ member?: string; status?: string; week?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const status =
    sp.status === 'all' ? undefined : LOG_STATUSES.some((s) => s.value === sp.status) ? sp.status : 'pending';
  const week = /^\d{4}-\d{2}-\d{2}$/.test(sp.week ?? '') ? istWeekStartDate(new Date(`${sp.week}T06:30:00Z`)) : null;
  const db = await createSessionClient();

  let q = db
    .from('work_logs')
    .select('id, user_id, work_date, hours, activity, description, status, review_note, reviewed_by_name, batches(name)')
    .order('work_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(300);
  if (status) q = q.eq('status', status);
  if (sp.member) q = q.eq('user_id', sp.member);
  if (week) q = q.gte('work_date', week).lte('work_date', addDays(week, 6));

  const [logsRes, membersRes] = await Promise.all([q, db.from('admin_users').select('user_id, name').order('name')]);
  const logs = (logsRes.data ?? []) as unknown as Log[];
  const members = (membersRes.data ?? []) as { user_id: string; name: string }[];
  const nameOf = new Map(members.map((m) => [m.user_id, m.name]));
  const pendingIds = logs.filter((l) => l.status === 'pending').map((l) => l.id);
  const total = logs.reduce((s, l) => s + Number(l.hours), 0);

  // Per-person totals for the rows shown
  const perPerson = [...new Set(logs.map((l) => l.user_id))]
    .map((uid) => ({ uid, name: nameOf.get(uid) ?? '—', hours: logs.filter((l) => l.user_id === uid).reduce((s, l) => s + Number(l.hours), 0) }))
    .sort((a, b) => b.hours - a.hours);

  const thisWeek = istWeekStartDate();
  const link = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { member: sp.member, status: sp.status, week: sp.week, ...patch };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    return `/admin/worklogs?${p.toString()}`;
  };

  return (
    <>
      <PageHeader title="Work logs" description="Review hours logged by the team. Approved hours are what you pay on." />

      <form action="/admin/worklogs" className="mb-4 flex flex-wrap items-end gap-2">
        <div>
          <label htmlFor="wl-member" className="block text-xs font-semibold text-navy-900/70">
            Person
          </label>
          <select id="wl-member" name="member" defaultValue={sp.member ?? ''} className={cn(inputClass, 'w-44')}>
            <option value="">Everyone</option>
            {members.map((m) => (
              <option key={m.user_id} value={m.user_id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="wl-status" className="block text-xs font-semibold text-navy-900/70">
            Status
          </label>
          <select id="wl-status" name="status" defaultValue={sp.status ?? 'pending'} className={cn(inputClass, 'w-36')}>
            <option value="all">All</option>
            {LOG_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="wl-week" className="block text-xs font-semibold text-navy-900/70">
            Week containing
          </label>
          <input id="wl-week" name="week" type="date" defaultValue={sp.week ?? ''} className={cn(inputClass, 'w-44')} />
        </div>
        <button type="submit" className={adminButton('secondary')}>
          Apply
        </button>
        <Link href={link({ week: thisWeek, status: 'all' })} className={adminButton('ghost')}>
          This week
        </Link>
        <Link href={link({ week: addDays(thisWeek, -7), status: 'all' })} className={adminButton('ghost')}>
          Last week
        </Link>
      </form>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Entries shown" value={logs.length} />
        <StatTile label="Hours shown" value={formatHours(total)} />
        <StatTile label="Pending in view" value={pendingIds.length} />
        <StatTile
          label="Top hours"
          value={perPerson[0] ? formatHours(perPerson[0].hours) : '—'}
          hint={perPerson[0]?.name}
        />
      </div>

      {perPerson.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {perPerson.map((p) => (
            <Link
              key={p.uid}
              href={link({ member: p.uid })}
              className="rounded-lg border border-navy-900/12 bg-white px-3 py-1.5 text-sm hover:border-navy-900/40"
            >
              <span className="font-semibold">{p.name}</span> <span className="tabular-nums text-navy-900/65">{formatHours(p.hours)}</span>
            </Link>
          ))}
        </div>
      )}

      {pendingIds.length > 1 && (
        <form action={approveWorkLogs} className="mb-4">
          {pendingIds.map((id) => (
            <input key={id} type="hidden" name="ids" value={id} />
          ))}
          <SubmitButton confirm={`Approve all ${pendingIds.length} pending entries shown?`}>Approve all {pendingIds.length} pending</SubmitButton>
        </form>
      )}

      {logs.length === 0 ? (
        <EmptyState title={status === 'pending' ? 'All caught up — nothing to approve' : 'No entries match'} />
      ) : (
        <ul className="divide-y divide-navy-900/8 overflow-hidden rounded-xl border border-navy-900/12 bg-white">
          {logs.map((l) => {
            const meta = statusMeta(LOG_STATUSES, l.status);
            return (
              <li key={l.id} className="grid grid-cols-1 gap-3 px-4 py-3 lg:grid-cols-[1fr_auto] lg:items-start">
                <div className="min-w-0">
                  <p className="text-sm">
                    <Link href={`/admin/team/${l.user_id}`} className="font-semibold hover:underline">
                      {nameOf.get(l.user_id) ?? '—'}
                    </Link>
                    <span className="text-navy-900/70">
                      {' '}
                      · {formatDate(l.work_date)} · <strong className="tabular-nums text-ink">{formatHours(Number(l.hours))}</strong> ·{' '}
                      {activityLabel(l.activity)}
                      {l.batches ? ` · ${l.batches.name}` : ''}
                    </span>
                  </p>
                  <p className="mt-0.5 text-sm whitespace-pre-wrap text-navy-900/80">{l.description}</p>
                  {l.review_note && (
                    <p className="mt-1 text-xs text-navy-900/60">
                      Note from {l.reviewed_by_name ?? 'admin'}: {l.review_note}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                  {l.status !== 'approved' && (
                    <form action={reviewWorkLog}>
                      <input type="hidden" name="id" value={l.id} />
                      <input type="hidden" name="decision" value="approve" />
                      <SubmitButton variant="secondary" className="py-1">
                        Approve
                      </SubmitButton>
                    </form>
                  )}
                  {l.status !== 'rejected' && (
                    <details className="group relative">
                      <summary className={cn(adminButton('ghost', 'py-1'), 'list-none [&::-webkit-details-marker]:hidden')}>Reject…</summary>
                      <form
                        action={reviewWorkLog}
                        className="absolute right-0 z-10 mt-1 w-72 space-y-2 rounded-lg border border-navy-900/15 bg-white p-3 shadow-xl"
                      >
                        <input type="hidden" name="id" value={l.id} />
                        <input type="hidden" name="decision" value="reject" />
                        <label htmlFor={`note-${l.id}`} className="block text-xs font-semibold">
                          Reason (they’ll see this)
                        </label>
                        <textarea id={`note-${l.id}`} name="review_note" required rows={2} className={inputClass} placeholder="e.g. Class was 1 h, not 2 h" />
                        <SubmitButton variant="danger" className="w-full">
                          Send back
                        </SubmitButton>
                      </form>
                    </details>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
