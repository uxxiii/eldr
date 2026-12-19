'use server';

import { revalidatePath } from 'next/cache';
import { adminDb, check, optional, required, text } from './helpers';

/** Approve or reject one work log. */
export async function reviewWorkLog(fd: FormData) {
  const { db, admin } = await adminDb();
  const id = required(fd, 'id', 'Work log');
  const decision = text(fd, 'decision') === 'reject' ? 'rejected' : 'approved';
  const note = optional(fd, 'review_note', 500);
  if (decision === 'rejected' && !note) throw new Error('Add a short reason when rejecting, so they know what to fix.');

  check(
    await db
      .from('work_logs')
      .update({ status: decision, review_note: note, reviewed_by_name: admin.name, reviewed_at: new Date().toISOString() })
      .eq('id', id),
    'review work log'
  );
  revalidatePath('/admin', 'layout');
  revalidatePath('/team', 'layout');
}

/** Approve every pending log whose id is submitted (the rows currently shown). */
export async function approveWorkLogs(fd: FormData) {
  const { db, admin } = await adminDb();
  const ids = fd.getAll('ids').filter((v): v is string => typeof v === 'string' && v.length > 0);
  if (!ids.length) return;
  check(
    await db
      .from('work_logs')
      .update({ status: 'approved', reviewed_by_name: admin.name, reviewed_at: new Date().toISOString() })
      .in('id', ids)
      .eq('status', 'pending'),
    'approve work logs'
  );
  revalidatePath('/admin', 'layout');
  revalidatePath('/team', 'layout');
}
