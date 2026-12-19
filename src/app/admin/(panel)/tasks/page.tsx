import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { adminButton, Badge, EmptyState, inputClass, PageHeader } from '@/components/admin/ui';
import { DueText, PriorityBadge } from '@/components/team/TaskBits';
import { cn } from '@/components/ui';
import { TASK_STATUSES } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Tasks' };

type Task = {
  id: string;
  title: string;
  status: string;
  priority: string;
  due_date: string | null;
  assigned_to: string | null;
  completed_at: string | null;
};

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ member?: string; created?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const db = await createSessionClient();
  const since = new Date(Date.now() - 14 * 86_400_000).toISOString();

  const [membersRes, openRes, doneRes] = await Promise.all([
    db.from('admin_users').select('user_id, name').eq('is_active', true).order('name'),
    (() => {
      let q = db.from('tasks').select('id, title, status, priority, due_date, assigned_to, completed_at').neq('status', 'done');
      if (sp.member) q = q.eq('assigned_to', sp.member);
      return q.order('due_date', { nullsFirst: false });
    })(),
    (() => {
      let q = db.from('tasks').select('id, title, status, priority, due_date, assigned_to, completed_at').eq('status', 'done').gte('completed_at', since);
      if (sp.member) q = q.eq('assigned_to', sp.member);
      return q.order('completed_at', { ascending: false });
    })(),
  ]);
  const members = (membersRes.data ?? []) as { user_id: string; name: string }[];
  const nameOf = new Map(members.map((m) => [m.user_id, m.name]));
  const all = [...((openRes.data ?? []) as Task[]), ...((doneRes.data ?? []) as Task[])];
  const columns = TASK_STATUSES.map((s) => ({ ...s, tasks: all.filter((t) => t.status === s.value) }));

  return (
    <>
      <PageHeader
        title="Tasks"
        description="Assign work to the team. Done column shows the last 14 days."
        actions={
          <>
            <form action="/admin/tasks" className="flex gap-2">
              <label htmlFor="member-filter" className="sr-only">
                Filter by person
              </label>
              <select id="member-filter" name="member" defaultValue={sp.member ?? ''} className={cn(inputClass, 'mt-0 w-44')}>
                <option value="">Everyone</option>
                {members.map((m) => (
                  <option key={m.user_id} value={m.user_id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <button type="submit" className={adminButton('secondary')}>
                Filter
              </button>
            </form>
            <Link href="/admin/tasks/new" className={adminButton('primary')}>
              <Plus className="h-4 w-4" /> New task
            </Link>
          </>
        }
      />
      {sp.created && (
        <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          Task created — it’s in their portal now.
        </p>
      )}

      {all.length === 0 ? (
        <EmptyState title="No tasks">Create one and assign it to someone on the team.</EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {columns.map((col) => (
            <section key={col.value} className="rounded-xl bg-navy-900/[0.04] p-3">
              <h2 className="flex items-center justify-between px-1 pb-2 text-sm font-bold">
                {col.label} <span className="font-mono text-xs text-navy-900/55">{col.tasks.length}</span>
              </h2>
              <ul className="space-y-2">
                {col.tasks.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/admin/tasks/${t.id}`}
                      className="block rounded-lg border border-navy-900/12 bg-white p-3 transition-colors hover:border-navy-900/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold">{t.title}</p>
                        <PriorityBadge priority={t.priority} />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        {t.assigned_to ? <Badge>{nameOf.get(t.assigned_to) ?? 'Former member'}</Badge> : <Badge tone="amber">Unassigned</Badge>}
                        <DueText due={t.due_date} done={t.status === 'done'} />
                      </div>
                    </Link>
                  </li>
                ))}
                {col.tasks.length === 0 && <li className="px-1 py-2 text-sm text-navy-900/50">Nothing here.</li>}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
