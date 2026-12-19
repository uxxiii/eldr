'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { BATCH_STATUSES } from '@/lib/admin-constants';
import { adminDb, check, int, oneOf, optional, required, text } from './helpers';

const STATUS_VALUES = BATCH_STATUSES.map((s) => s.value);

export async function saveBatch(fd: FormData) {
  const { db } = await adminDb();
  const id = text(fd, 'id');
  const capacity = Math.min(Math.max(int(fd, 'capacity', 8), 1), 50);
  // Coach = a team member (so they see this batch in their portal); name kept for display.
  const coachId = optional(fd, 'coach_id', 64);
  let coachName: string | null = null;
  if (coachId) {
    const { data: m } = await db.from('admin_users').select('name').eq('user_id', coachId).maybeSingle();
    coachName = m?.name ?? null;
  }
  const fields = {
    coach_id: coachId,
    name: required(fd, 'name', 'Batch name', 120),
    programme: optional(fd, 'programme', 120),
    level: oneOf(text(fd, 'level'), ['junior', 'senior', 'mixed'] as const, 'mixed'),
    schedule: optional(fd, 'schedule', 160),
    coach: coachName,
    capacity,
    start_date: optional(fd, 'start_date', 10),
    meeting_link: optional(fd, 'meeting_link', 500),
    status: oneOf(text(fd, 'status'), STATUS_VALUES, 'active'),
    // Optional price override (blank = use the programme's fee/cycle from Site content)
    fee_amount: (() => {
      const raw = text(fd, 'fee_amount', 12).replace(/[₹,\s]/g, '');
      if (!raw) return null;
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0) throw new Error('Batch fee must be a number.');
      return n || null;
    })(),
    fee_cycle: text(fd, 'fee_cycle') ? oneOf(text(fd, 'fee_cycle'), ['monthly', 'quarterly', 'one_time'] as const, 'monthly') : null,
  };

  if (id) {
    check(await db.from('batches').update(fields).eq('id', id), 'update batch');
    revalidatePath('/admin', 'layout');
    redirect(`/admin/batches/${id}?saved=1`);
  }
  const { data } = check(await db.from('batches').insert(fields).select('id').single(), 'create batch');
  revalidatePath('/admin', 'layout');
  redirect(`/admin/batches/${data.id}`);
}

export async function deleteBatch(fd: FormData) {
  const { db } = await adminDb();
  check(await db.from('batches').delete().eq('id', required(fd, 'id', 'Batch')), 'delete batch');
  revalidatePath('/admin', 'layout');
  redirect('/admin/batches');
}
