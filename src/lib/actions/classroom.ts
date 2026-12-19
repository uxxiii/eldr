'use server';

/**
 * Attendance + homework, used by coaches (team portal) and admins.
 * RLS allows a coach to touch ONLY the batches they coach; admins can touch all.
 */
import { revalidatePath } from 'next/cache';
import { istToday } from '@/lib/admin-constants';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';
import { check, optional, required, text } from './admin/helpers';

const STATUSES = ['present', 'late', 'absent', 'excused'] as const;

function refresh(batchId: string) {
  revalidatePath(`/team/batches/${batchId}`);
  revalidatePath(`/admin/batches/${batchId}`);
  revalidatePath('/portal', 'layout');
}

export async function saveAttendance(fd: FormData) {
  const member = await requireMember();
  const db = await createSessionClient();
  const batchId = required(fd, 'batch_id', 'Batch');
  const date = required(fd, 'session_date', 'Date', 10);
  if (date > istToday()) throw new Error('You can’t take attendance for a future date.');

  const { data: session } = check(
    await db
      .from('class_sessions')
      .upsert(
        { batch_id: batchId, session_date: date, topic: optional(fd, 'topic', 200), taken_by: member.userId, taken_by_name: member.name },
        { onConflict: 'batch_id,session_date' }
      )
      .select('id')
      .single(),
    'save class'
  );

  const studentIds = fd.getAll('student_ids').map(String);
  const rows = studentIds.map((sid) => {
    const s = text(fd, `status_${sid}`);
    return { session_id: session.id, student_id: sid, status: (STATUSES as readonly string[]).includes(s) ? s : 'present' };
  });
  if (rows.length) check(await db.from('attendance').upsert(rows, { onConflict: 'session_id,student_id' }), 'save attendance');
  refresh(batchId);
}

export async function deleteSession(fd: FormData) {
  await requireMember();
  const db = await createSessionClient();
  const batchId = required(fd, 'batch_id', 'Batch');
  check(await db.from('class_sessions').delete().eq('id', required(fd, 'id', 'Class')), 'delete class');
  refresh(batchId);
}

/** links: one per line, "Label | https://…" or just a URL. files: JSON [{name, path}] from the uploader. */
export async function postAssignment(fd: FormData) {
  const member = await requireMember();
  const db = await createSessionClient();
  const batchId = required(fd, 'batch_id', 'Batch');

  const links = text(fd, 'links', 5000)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [a, b] = l.includes('|') ? l.split('|').map((s) => s.trim()) : [null, l];
      const url = (b ?? '').trim();
      if (!/^https?:\/\//i.test(url)) throw new Error(`“${url}” isn’t a valid link (must start with https://).`);
      return { label: a || new URL(url).hostname.replace(/^www\./, ''), url };
    })
    .slice(0, 20);

  let files: { name: string; path: string }[] = [];
  try {
    files = JSON.parse(text(fd, 'files', 20000) || '[]');
  } catch {
    files = [];
  }
  files = files.filter((f) => typeof f?.path === 'string' && f.path.startsWith(`${batchId}/`)).slice(0, 20);

  check(
    await db.from('assignments').insert({
      batch_id: batchId,
      title: required(fd, 'title', 'Title', 200),
      description: optional(fd, 'description', 5000),
      links,
      files,
      due_date: optional(fd, 'due_date', 10),
      created_by: member.userId,
      created_by_name: member.name,
    }),
    'post homework'
  );
  refresh(batchId);
}

export async function deleteAssignment(fd: FormData) {
  await requireMember();
  const db = await createSessionClient();
  const batchId = required(fd, 'batch_id', 'Batch');
  check(await db.from('assignments').delete().eq('id', required(fd, 'id', 'Homework')), 'delete homework');
  refresh(batchId);
}
