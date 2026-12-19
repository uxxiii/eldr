import type { Metadata } from 'next';
import { TaskForm } from '@/components/admin/TaskForm';
import { Card, PageHeader } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'New task' };

export default async function NewTaskPage({ searchParams }: { searchParams: Promise<{ assignee?: string }> }) {
  await requireAdmin();
  const { assignee } = await searchParams;
  const db = await createSessionClient();
  const { data } = await db.from('admin_users').select('user_id, name').eq('is_active', true).order('name');
  return (
    <>
      <PageHeader title="New task" back={{ href: '/admin/tasks', label: 'Tasks' }} />
      <Card className="max-w-2xl">
        <TaskForm members={(data ?? []) as { user_id: string; name: string }[]} defaultAssignee={assignee} />
      </Card>
    </>
  );
}
