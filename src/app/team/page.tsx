import { ArrowRight, Video } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, Card, formatDate, PageHeader, StatTile } from '@/components/admin/ui';
import { DueText, PriorityBadge, TaskStatusSwitch } from '@/components/team/TaskBits';
import { WorkLogForm } from '@/components/team/WorkLogForm';
import { activityLabel, addDays, formatHours, istWeekStartDate, LOG_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Home' };

type Log = { id: string; work_date: string; hours: number; activity: string; description: string; status: string };
type Task = { id: string; title: string; status: string; priority: string; due_date: string | null };
type Batch = { id: string; name: string; schedule: string | null; meeting_link: string | null };

export default async function TeamHome({ searchParams }: { searchParams: Promise<{ logged?: string }> }) {
  const member = await requireMember();
  const sp = await searchParams;
  const db = await createSessionClient();
  const weekStart = istWeekStartDate();

  const [logsRes, tasksRes, batchesRes, allBatchesRes] = await Promise.all([
    db.from('work_logs').select('id, work_date, hours, activity, description, status').eq('user_id', member.userId).gte('work_date', addDays(weekStart, -28)).order('work_date', { ascending: false }).order('created_at', { ascending: false }),
    db.from('tasks').select('id, title, status, priority, due_date').eq('assigned_to', member.userId).neq('status', 'done').order('due_date', { ascending: true, nullsFirst: false }),
    db.from('batches').select('id, name, schedule, meeting_link').eq('coach_id', member.userId).eq('status', 'active').order('name'),
    member.isAdmin
      ? db.from('batches').select('id, name').neq('status', 'completed').order('name')
      : db.from('batches').select('id, name').eq('coach_id', member.userId).neq('status', 'completed').order('name'),
  ]);

  const logs = (logsRes.data ?? []) as Log[];
  const tasks = (tasksRes.data ?? []) as Task[];
  const myBatches = (batchesRes.data ?? []) as Batch[];
  const thisWeek = logs.filter((l) => l.work_date >= weekStart);
  const weekHours = thisWeek.reduce((s, l) => s + Number(l.hours), 0);
  const approvedWeek = thisWeek.filter((l) => l.status === 'approved').reduce((s, l) => s + Number(l.hours), 0);
  const pending = logs.filter((l) => l.status === 'pending').length;
  const rejected = logs.filter((l) => l.status === 'rejected');

  const hour = new Date(Date.now() + 5.5 * 3600 * 1000).getUTCHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <PageHeader title={`${greeting}, ${member.name.split(' ')[0]}`} description={member.title ?? undefined} />

      {sp.logged && (
        <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          Work logged — it’s waiting for approval.
        </p>
      )}
      {rejected.length > 0 && (
        <Link
          href="/team/logs?status=rejected"
          className="mb-4 block rounded-lg border border-red-700/20 bg-red-50 px-4 py-3 text-sm text-red-900 hover:bg-red-100"
        >
          <strong>{rejected.length} work log{rejected.length > 1 ? 's were' : ' was'} sent back.</strong> Open to see why and resubmit →
        </Link>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Hours this week" value={formatHours(weekHours)} hint={`${formatHours(approvedWeek)} approved`} href="/team/logs" />
        <StatTile label="Awaiting approval" value={pending} hint="Last 4 weeks" href="/team/logs?status=pending" />
        <StatTile label="Open tasks" value={tasks.length} href="/team/tasks" />
        <StatTile label="My batches" value={myBatches.length} href="/team/batches" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Card title="Log work" className="xl:col-span-3">
          <WorkLogForm batches={(allBatchesRes.data ?? []) as { id: string; name: string }[]} returnTo="home" compact />
        </Card>

        <Card
          title="My tasks"
          className="xl:col-span-2"
          action={
            <Link href="/team/tasks" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
              All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <ul className="divide-y divide-navy-900/8">
            {tasks.slice(0, 6).map((t) => (
              <li key={t.id} className="flex flex-col gap-2 py-3">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/team/tasks/${t.id}`} className="font-semibold hover:underline">
                    {t.title}
                  </Link>
                  <PriorityBadge priority={t.priority} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <DueText due={t.due_date} />
                  <TaskStatusSwitch id={t.id} status={t.status} />
                </div>
              </li>
            ))}
            {tasks.length === 0 && <li className="py-2 text-sm text-navy-900/60">Nothing assigned right now.</li>}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Card
          title="Recent entries"
          className="xl:col-span-3"
          action={
            <Link href="/team/logs" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
              Full log <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <ul className="divide-y divide-navy-900/8">
            {logs.slice(0, 6).map((l) => {
              const meta = statusMeta(LOG_STATUSES, l.status);
              return (
                <li key={l.id} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {formatDate(l.work_date)} · {formatHours(Number(l.hours))} · {activityLabel(l.activity)}
                    </p>
                    <p className="truncate text-sm text-navy-900/65">{l.description}</p>
                  </div>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </li>
              );
            })}
            {logs.length === 0 && <li className="py-2 text-sm text-navy-900/60">No entries yet — log your first one above.</li>}
          </ul>
        </Card>

        <Card title="My batches" className="xl:col-span-2">
          <ul className="divide-y divide-navy-900/8">
            {myBatches.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <Link href={`/team/batches/${b.id}`} className="block truncate font-semibold hover:underline">
                    {b.name}
                  </Link>
                  {b.schedule && <p className="truncate text-xs text-navy-900/60">{b.schedule}</p>}
                </div>
                {b.meeting_link && (
                  <a href={b.meeting_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-900 hover:underline">
                    <Video className="h-4 w-4" /> Join
                  </a>
                )}
              </li>
            ))}
            {myBatches.length === 0 && <li className="py-2 text-sm text-navy-900/60">You’re not set as coach on any active batch.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
