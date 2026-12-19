import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyState, formatDate, PageHeader } from '@/components/admin/ui';
import { DueText, PriorityBadge, TaskStatusSwitch } from '@/components/team/TaskBits';
import { cn } from '@/components/ui';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'My tasks' };

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  due_date: string | null;
  completed_at: string | null;
  created_by_name: string | null;
};

const PRIORITY_RANK: Record<string, number> = { urgent: 0, high: 1, normal: 2, low: 3 };

export default async function MyTasksPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const member = await requireMember();
  const view = (await searchParams).view === 'done' ? 'done' : 'open';
  const db = await createSessionClient();
  let q = db
    .from('tasks')
    .select('id, title, description, status, priority, due_date, completed_at, created_by_name')
    .eq('assigned_to', member.userId);
  q = view === 'done' ? q.eq('status', 'done').order('completed_at', { ascending: false }).limit(50) : q.neq('status', 'done');
  const { data } = await q;
  const tasks = ((data ?? []) as Task[]).sort((a, b) =>
    view === 'done'
      ? 0
      : (PRIORITY_RANK[a.priority] ?? 2) - (PRIORITY_RANK[b.priority] ?? 2) || (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999')
  );

  return (
    <>
      <PageHeader title="My tasks" description="Work assigned to you by the team. Update the status as you go." />
      <nav className="mb-4 flex gap-1" aria-label="Task view">
        {(['open', 'done'] as const).map((v) => (
          <Link
            key={v}
            href={v === 'open' ? '/team/tasks' : '/team/tasks?view=done'}
            className={cn('rounded-lg px-3 py-1.5 text-sm font-semibold', view === v ? 'bg-navy-900 text-white' : 'text-navy-900/70 hover:bg-white')}
          >
            {v === 'open' ? 'Open' : 'Completed'}
          </Link>
        ))}
      </nav>

      {tasks.length === 0 ? (
        <EmptyState title={view === 'open' ? 'No open tasks' : 'No completed tasks yet'} />
      ) : (
        <ul className="divide-y divide-navy-900/8 overflow-hidden rounded-xl border border-navy-900/12 bg-white">
          {tasks.map((t) => (
            <li key={t.id} className="flex flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/team/tasks/${t.id}`} className="font-semibold hover:underline">
                    {t.title}
                  </Link>
                  <PriorityBadge priority={t.priority} />
                </div>
                {t.description && <p className="mt-0.5 line-clamp-1 text-sm text-navy-900/65">{t.description}</p>}
                <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-navy-900/55">
                  {view === 'done' ? <span>Completed {formatDate(t.completed_at)}</span> : <DueText due={t.due_date} />}
                  {t.created_by_name && <span>From {t.created_by_name}</span>}
                </p>
              </div>
              <TaskStatusSwitch id={t.id} status={t.status} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
