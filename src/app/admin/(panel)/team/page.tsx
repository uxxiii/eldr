import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { adminButton, Badge, PageHeader, Table, td, th } from '@/components/admin/ui';
import { cn } from '@/components/ui';
import { formatHours, istWeekStartDate, MEMBER_ROLES, statusMeta } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Team' };

type Member = { user_id: string; name: string; email: string | null; title: string | null; role: string; is_active: boolean };

export default async function TeamPage() {
  await requireAdmin();
  const db = await createSessionClient();
  const weekStart = istWeekStartDate();
  const [membersRes, logsRes, tasksRes] = await Promise.all([
    db.from('admin_users').select('user_id, name, email, title, role, is_active').order('is_active', { ascending: false }).order('name'),
    db.from('work_logs').select('user_id, hours, status').gte('work_date', weekStart),
    db.from('tasks').select('assigned_to, due_date').neq('status', 'done'),
  ]);
  const members = (membersRes.data ?? []) as Member[];
  const logs = (logsRes.data ?? []) as { user_id: string; hours: number; status: string }[];
  const tasks = (tasksRes.data ?? []) as { assigned_to: string | null; due_date: string | null }[];
  const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

  return (
    <>
      <PageHeader
        title="Team"
        description="Everyone with a login. Staff use the team portal; admins and owners also get this dashboard."
        actions={
          <Link href="/admin/team/new" className={adminButton('primary')}>
            <Plus className="h-4 w-4" /> Add team member
          </Link>
        }
      />
      <Table>
        <thead>
          <tr>
            <th className={th}>Name</th>
            <th className={th}>Access</th>
            <th className={cn(th, 'text-right')}>Hours this week</th>
            <th className={cn(th, 'text-right')}>Pending</th>
            <th className={cn(th, 'text-right')}>Open tasks</th>
          </tr>
        </thead>
        <tbody>
          {members.map((m) => {
            const mine = logs.filter((l) => l.user_id === m.user_id);
            const hours = mine.reduce((s, l) => s + Number(l.hours), 0);
            const pending = mine.filter((l) => l.status === 'pending').length;
            const open = tasks.filter((t) => t.assigned_to === m.user_id);
            const overdue = open.filter((t) => t.due_date && t.due_date < today).length;
            const role = statusMeta(MEMBER_ROLES, m.role);
            return (
              <tr key={m.user_id} className={cn('hover:bg-ice/60', !m.is_active && 'opacity-55')}>
                <td className={td}>
                  <Link href={`/admin/team/${m.user_id}`} className="font-semibold hover:underline">
                    {m.name}
                  </Link>
                  <p className="text-xs text-navy-900/60">{[m.title, m.email].filter(Boolean).join(' · ')}</p>
                </td>
                <td className={td}>
                  <span className="inline-flex gap-1.5">
                    <Badge tone={role.tone}>{role.label}</Badge>
                    {!m.is_active && <Badge tone="red">Deactivated</Badge>}
                  </span>
                </td>
                <td className={cn(td, 'text-right font-semibold tabular-nums')}>{hours ? formatHours(hours) : '—'}</td>
                <td className={cn(td, 'text-right tabular-nums')}>
                  {pending ? (
                    <Link href={`/admin/worklogs?member=${m.user_id}&status=pending`} className="font-semibold text-amber-800 hover:underline">
                      {pending}
                    </Link>
                  ) : (
                    '—'
                  )}
                </td>
                <td className={cn(td, 'text-right tabular-nums')}>
                  {open.length || '—'}
                  {overdue > 0 && <span className="ml-1.5 text-xs font-semibold text-red-700">({overdue} overdue)</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </>
  );
}
