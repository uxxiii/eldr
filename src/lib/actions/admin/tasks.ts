'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { TASK_PRIORITIES, TASK_STATUSES } from '@/lib/admin-constants';
import { adminDb, check, oneOf, optional, required, text } from './helpers';

const PRIORITY_VALUES = TASK_PRIORITIES.map((p) => p.value);
const STATUS_VALUES = TASK_STATUSES.map((s) => s.value);

export async function saveTask(fd: FormData) {
  const { db, admin } = await adminDb();
  const id = text(fd, 'id');
  const fields = {
    title: required(fd, 'title', 'Title', 200),
    description: optional(fd, 'description', 5000),
    assigned_to: optional(fd, 'assigned_to', 64),
    due_date: optional(fd, 'due_date', 10),
    priority: oneOf(text(fd, 'priority'), PRIORITY_VALUES, 'normal'),
    status: oneOf(text(fd, 'status'), STATUS_VALUES, 'todo'),
  };

  if (id) {
    check(await db.from('tasks').update(fields).eq('id', id), 'update task');
    revalidatePath('/admin', 'layout');
    revalidatePath('/team', 'layout');
    redirect(`/admin/tasks/${id}?saved=1`);
  }
  const { data } = check(
    await db
      .from('tasks')
      .insert({ ...fields, created_by: admin.userId, created_by_name: admin.name })
      .select('id')
      .single(),
    'create task'
  );
  revalidatePath('/admin', 'layout');
  revalidatePath('/team', 'layout');
  redirect(text(fd, 'return_to') === 'list' ? '/admin/tasks?created=1' : `/admin/tasks/${data.id}`);
}

export async function deleteTask(fd: FormData) {
  const { db } = await adminDb();
  check(await db.from('tasks').delete().eq('id', required(fd, 'id', 'Task')), 'delete task');
  revalidatePath('/admin', 'layout');
  revalidatePath('/team', 'layout');
  redirect('/admin/tasks');
}
