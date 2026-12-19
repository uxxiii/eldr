'use server';

/**
 * Actions for the team portal (/team). Every query runs as the signed-in
 * member through RLS, so staff can only ever touch their own rows — the
 * database rejects anything else even if these checks were bypassed.
 */
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { istToday, LEAD_STATUSES, TASK_STATUSES, WORK_ACTIVITIES } from '@/lib/admin-constants';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';
import { check, istDateTime, oneOf, optional, required, text } from './admin/helpers';

async function memberDb() {
  const member = await requireMember();
  const db = await createSessionClient();
  return { member, db };
}

const ACTIVITY_VALUES = WORK_ACTIVITIES.map((a) => a.value);

function logFields(fd: FormData) {
  const hours = Number.parseFloat(required(fd, 'hours', 'Hours'));
  if (!Number.isFinite(hours) || hours <= 0 || hours > 16) throw new Error('Hours must be between 0.25 and 16.');
  const workDate = required(fd, 'work_date', 'Date', 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(workDate)) throw new Error('Invalid date.');
  if (workDate > istToday()) throw new Error('You can’t log work for a future date.');
  return {
    work_date: workDate,
    hours: Math.round(hours * 4) / 4, // quarter-hour steps
    activity: oneOf(text(fd, 'activity'), ACTIVITY_VALUES, 'other'),
    batch_id: optional(fd, 'batch_id', 64),
    description: required(fd, 'description', 'What you worked on', 2000),
  };
}

export async function logWork(fd: FormData) {
  const { member, db } = await memberDb();
  check(await db.from('work_logs').insert({ ...logFields(fd), user_id: member.userId }), 'save work log');
  revalidatePath('/team', 'layout');
  revalidatePath('/admin', 'layout');
  const back = text(fd, 'return_to');
  redirect(back === 'home' ? '/team?logged=1' : '/team/logs?logged=1');
}

export async function updateWorkLog(fd: FormData) {
  const { db } = await memberDb();
  const id = required(fd, 'id', 'Work log');
  const res = await db.from('work_logs').update(logFields(fd)).eq('id', id).select('id');
  check(res, 'update work log');
  if (!res.data?.length) throw new Error('This entry was already approved and can no longer be edited.');
  revalidatePath('/team', 'layout');
  revalidatePath('/admin', 'layout');
  redirect('/team/logs?updated=1');
}

export async function deleteWorkLog(fd: FormData) {
  const { db } = await memberDb();
  check(await db.from('work_logs').delete().eq('id', required(fd, 'id', 'Work log')), 'delete work log');
  revalidatePath('/team', 'layout');
  revalidatePath('/admin', 'layout');
  redirect('/team/logs');
}

export async function setTaskStatus(fd: FormData) {
  const { db } = await memberDb();
  const id = required(fd, 'id', 'Task');
  const status = oneOf(text(fd, 'status'), TASK_STATUSES.map((s) => s.value), 'todo');
  check(await db.from('tasks').update({ status }).eq('id', id), 'update task');
  revalidatePath('/team', 'layout');
  revalidatePath('/admin', 'layout');
}

/** Used by both staff (own tasks) and admins (any task) — RLS decides. */
export async function addTaskComment(fd: FormData) {
  const { member, db } = await memberDb();
  const taskId = required(fd, 'task_id', 'Task');
  check(
    await db.from('task_comments').insert({
      task_id: taskId,
      author_id: member.userId,
      author_name: member.name,
      body: required(fd, 'body', 'Comment', 4000),
    }),
    'add comment'
  );
  revalidatePath(`/team/tasks/${taskId}`);
  revalidatePath(`/admin/tasks/${taskId}`);
}

export async function updateAssignedLead(fd: FormData) {
  const { db } = await memberDb();
  const id = required(fd, 'id', 'Lead');
  const status = oneOf(text(fd, 'status'), LEAD_STATUSES.map((s) => s.value), 'contacted');
  check(await db.from('leads').update({ status, demo_at: istDateTime(fd, 'demo_at') }).eq('id', id), 'update lead');
  revalidatePath('/team', 'layout');
  revalidatePath('/admin', 'layout');
}

export async function addAssignedLeadNote(fd: FormData) {
  const { member, db } = await memberDb();
  const leadId = required(fd, 'lead_id', 'Lead');
  check(
    await db.from('lead_notes').insert({ lead_id: leadId, body: required(fd, 'body', 'Note', 4000), author: member.name }),
    'add note'
  );
  revalidatePath(`/team/leads/${leadId}`);
  revalidatePath(`/admin/leads/${leadId}`);
}

/* Blog drafts ------------------------------------------------------- */

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const CATEGORIES = ['Tournament Stories', 'MasterClass', 'Parent Guides'] as const;

export async function saveDraft(fd: FormData) {
  const { member, db } = await memberDb();
  const id = text(fd, 'id');
  const title = required(fd, 'title', 'Title', 200);
  const slug = slugify(text(fd, 'slug') || title);
  if (!slug) throw new Error('The URL must contain letters or numbers.');
  const submit = text(fd, 'intent') === 'submit';

  const fields = {
    title,
    slug,
    excerpt: text(fd, 'excerpt', 400),
    category: oneOf(text(fd, 'category'), CATEGORIES, 'Tournament Stories'),
    cover_image: optional(fd, 'cover_image', 500),
    body: text(fd, 'body', 100000),
    read_time: optional(fd, 'read_time', 30),
    status: 'draft' as const,
    ...(submit ? { submitted_at: new Date().toISOString() } : {}),
  };

  const res = id
    ? await db.from('blog_posts').update(fields).eq('id', id).select('id').single()
    : await db
        .from('blog_posts')
        .insert({ ...fields, author_id: member.userId, author_name: member.name })
        .select('id')
        .single();
  if (res.error?.code === '23505') throw new Error(`Another post already uses the URL “/blog/${slug}”.`);
  if (res.error?.code === 'PGRST116') throw new Error('This post has been published by an admin and can no longer be edited here.');
  check(res, 'save draft');

  revalidatePath('/admin/blog');
  revalidatePath('/team/blog');
  redirect(`/team/blog/${res.data!.id}?saved=${submit ? 'submit' : 'draft'}`);
}

export async function deleteDraft(fd: FormData) {
  const { db } = await memberDb();
  check(await db.from('blog_posts').delete().eq('id', required(fd, 'id', 'Post')), 'delete draft');
  revalidatePath('/team/blog');
  revalidatePath('/admin/blog');
  redirect('/team/blog');
}
