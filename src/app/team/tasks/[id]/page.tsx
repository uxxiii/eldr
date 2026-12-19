import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Card, formatDate, PageHeader } from '@/components/admin/ui';
import { CommentThread, DueText, PriorityBadge, TaskStatusSwitch, type Comment } from '@/components/team/TaskBits';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Task' };

export default async function TeamTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const db = await createSessionClient();
  const [{ data: task }, { data: comments }] = await Promise.all([
    db.from('tasks').select('*').eq('id', id).eq('assigned_to', member.userId).maybeSingle(),
    db.from('task_comments').select('id, author_name, body, created_at').eq('task_id', id).order('created_at'),
  ]);
  if (!task) notFound();

  return (
    <>
      <PageHeader
        back={{ href: '/team/tasks', label: 'My tasks' }}
        title={task.title}
        description={
          <span className="inline-flex flex-wrap items-center gap-3">
            <PriorityBadge priority={task.priority} />
            <DueText due={task.due_date} done={task.status === 'done'} />
            {task.created_by_name && <span>Assigned by {task.created_by_name} · {formatDate(task.created_at)}</span>}
          </span>
        }
        actions={<TaskStatusSwitch id={task.id} status={task.status} />}
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title="Details" className="h-fit xl:col-span-1">
          <p className="text-sm whitespace-pre-wrap text-navy-900/85">{task.description || 'No extra details.'}</p>
        </Card>
        <Card title="Updates" className="xl:col-span-2">
          <CommentThread taskId={task.id} comments={(comments ?? []) as Comment[]} />
        </Card>
      </div>
    </>
  );
}
