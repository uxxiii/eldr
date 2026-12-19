import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { TaskForm } from '@/components/admin/TaskForm';
import { Card, formatDate, PageHeader } from '@/components/admin/ui';
import { CommentThread, type Comment } from '@/components/team/TaskBits';
import { deleteTask } from '@/lib/actions/admin/tasks';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Task' };

export default async function AdminTaskPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const db = await createSessionClient();
  const [{ data: task }, { data: comments }, { data: members }] = await Promise.all([
    db.from('tasks').select('*').eq('id', id).maybeSingle(),
    db.from('task_comments').select('id, author_name, body, created_at').eq('task_id', id).order('created_at'),
    db.from('admin_users').select('user_id, name').eq('is_active', true).order('name'),
  ]);
  if (!task) notFound();

  return (
    <>
      <PageHeader
        back={{ href: '/admin/tasks', label: 'Tasks' }}
        title={task.title}
        description={`Created ${formatDate(task.created_at)}${task.created_by_name ? ` by ${task.created_by_name}` : ''}${
          task.completed_at ? ` · completed ${formatDate(task.completed_at, true)}` : ''
        }`}
      />
      {sp.saved && (
        <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          Task saved.
        </p>
      )}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title="Updates" className="xl:col-span-2">
          <CommentThread taskId={task.id} comments={(comments ?? []) as Comment[]} />
        </Card>
        <div className="space-y-6">
          <Card title="Task">
            <TaskForm task={task} members={(members ?? []) as { user_id: string; name: string }[]} />
          </Card>
          <Card title="Danger zone">
            <form action={deleteTask}>
              <input type="hidden" name="id" value={task.id} />
              <SubmitButton variant="danger" confirm="Delete this task and its updates?">
                Delete task
              </SubmitButton>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
