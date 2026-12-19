import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EditMemberForm, ResetPasswordForm, type MemberValues } from '@/components/admin/MemberForms';
import { adminButton, Badge, Card, formatDate, PageHeader, StatTile, waLink } from '@/components/admin/ui';
import { DueText, PriorityBadge } from '@/components/team/TaskBits';
import {
  activityLabel,
  addDays,
  formatHours,
  istWeekStartDate,
  LOG_STATUSES,
  MEMBER_ROLES,
  statusMeta,
  TASK_STATUSES,
} from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Team member' };

type Log = { id: string; work_date: string; hours: number; activity: string; description: string; status: string };
type Task = { id: string; title: string; status: string; priority: string; due_date: string | null };

export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const db = await createSessionClient();
  const weekStart = istWeekStartDate();
  const monthStart = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 8) + '01';

  const [{ data: member }, logsRes, tasksRes, batchesRes, leadsRes] = await Promise.all([
    db.from('admin_users').select('*').eq('user_id', id).maybeSingle(),
    db.from('work_logs').select('id, work_date, hours, activity, description, status').eq('user_id', id).gte('work_date', addDays(weekStart, -35)).order('work_date', { ascending: false }),
    db.from('tasks').select('id, title, status, priority, due_date').eq('assigned_to', id).neq('status', 'done').order('due_date', { nullsFirst: false }),
    db.from('batches').select('id, name, schedule').eq('coach_id', id).eq('status', 'active'),
    db.from('leads').select('id', { count: 'exact', head: true }).eq('assigned_to', id).in('status', ['new', 'contacted', 'demo_scheduled']),
  ]);
  if (!member) notFound();

  const logs = (logsRes.data ?? []) as Log[];
  const tasks = (tasksRes.data ?? []) as Task[];
  const sum = (rows: Log[]) => rows.reduce((s, l) => s + Number(l.hours), 0);
  const week = logs.filter((l) => l.work_date >= weekStart);
  const month = logs.filter((l) => l.work_date >= monthStart && l.status === 'approved');
  const role = statusMeta(MEMBER_ROLES, member.role);
  const wa = waLink(member.phone);

  return (
    <>
      <PageHeader
        back={{ href: '/admin/team', label: 'Team' }}
        title={member.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <Badge tone={role.tone}>{role.label}</Badge>
            {!member.is_active && <Badge tone="red">Deactivated</Badge>}
            <span>{[member.title, member.email].filter(Boolean).join(' · ')}</span>
          </span>
        }
        actions={
          <>
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" className={adminButton('secondary')}>
                WhatsApp
              </a>
            )}
            <Link href={`/admin/tasks/new?assignee=${member.user_id}`} className={adminButton('primary')}>
              <Plus className="h-4 w-4" /> Assign task
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Hours this week" value={formatHours(sum(week))} hint={`${week.filter((l) => l.status === 'pending').length} pending`} />
        <StatTile label="Approved this month" value={formatHours(sum(month))} href={`/admin/worklogs?member=${member.user_id}&status=approved`} />
        <StatTile label="Open tasks" value={tasks.length} />
        <StatTile label="Open leads" value={leadsRes.count ?? 0} hint={`${batchesRes.data?.length ?? 0} active batches`} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card
            title="Recent work"
            action={
              <Link href={`/admin/worklogs?member=${member.user_id}`} className="text-sm font-semibold hover:underline">
                Review all →
              </Link>
            }
          >
            <ul className="divide-y divide-navy-900/8">
              {logs.slice(0, 10).map((l) => {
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
              {logs.length === 0 && <li className="py-2 text-sm text-navy-900/60">No work logged in the last 5 weeks.</li>}
            </ul>
          </Card>

          <Card title="Open tasks">
            <ul className="divide-y divide-navy-900/8">
              {tasks.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <Link href={`/admin/tasks/${t.id}`} className="font-semibold hover:underline">
                      {t.title}
                    </Link>
                    <div className="mt-0.5">
                      <DueText due={t.due_date} />
                    </div>
                  </div>
                  <span className="flex gap-1.5">
                    <PriorityBadge priority={t.priority} />
                    <Badge tone={statusMeta(TASK_STATUSES, t.status).tone}>{statusMeta(TASK_STATUSES, t.status).label}</Badge>
                  </span>
                </li>
              ))}
              {tasks.length === 0 && <li className="py-2 text-sm text-navy-900/60">No open tasks.</li>}
            </ul>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Profile & access">
            <EditMemberForm member={member as MemberValues} canManageRoles={admin.role === 'owner'} isSelf={member.user_id === admin.userId} />
          </Card>
          <Card title="Password">
            <ResetPasswordForm userId={member.user_id} />
          </Card>
          {(batchesRes.data?.length ?? 0) > 0 && (
            <Card title="Coaches">
              <ul className="space-y-2 text-sm">
                {(batchesRes.data as { id: string; name: string; schedule: string | null }[]).map((b) => (
                  <li key={b.id}>
                    <Link href={`/admin/batches/${b.id}`} className="font-semibold hover:underline">
                      {b.name}
                    </Link>
                    {b.schedule && <span className="text-navy-900/60"> · {b.schedule}</span>}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
