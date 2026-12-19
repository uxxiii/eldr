'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { PAYMENT_METHODS, STUDENT_STATUSES } from '@/lib/admin-constants';
import { adminDb, check, oneOf, optional, required, text } from './helpers';

const STATUS_VALUES = STUDENT_STATUSES.map((s) => s.value);
const METHOD_VALUES = PAYMENT_METHODS.map((m) => m.value);

function studentFields(fd: FormData) {
  return {
    name: required(fd, 'name', 'Name', 120),
    grade: optional(fd, 'grade', 40),
    school: optional(fd, 'school', 160),
    city: optional(fd, 'city', 80),
    parent_name: optional(fd, 'parent_name', 120),
    parent_phone: optional(fd, 'parent_phone', 30),
    parent_email: optional(fd, 'parent_email', 160),
    status: oneOf(text(fd, 'status'), STATUS_VALUES, 'active'),
    joined_on: optional(fd, 'joined_on', 10) ?? new Date().toISOString().slice(0, 10),
    notes: optional(fd, 'notes', 4000),
  };
}

export async function saveStudent(fd: FormData) {
  const { db } = await adminDb();
  const id = text(fd, 'id');
  if (id) {
    check(await db.from('students').update(studentFields(fd)).eq('id', id), 'update student');
    revalidatePath('/admin', 'layout');
    redirect(`/admin/students/${id}?saved=1`);
  }
  const { data } = check(await db.from('students').insert(studentFields(fd)).select('id').single(), 'create student');
  revalidatePath('/admin', 'layout');
  redirect(`/admin/students/${data.id}?new=1`);
}

export async function deleteStudent(fd: FormData) {
  const { db } = await adminDb();
  check(await db.from('students').delete().eq('id', required(fd, 'id', 'Student id')), 'delete student');
  revalidatePath('/admin', 'layout');
  redirect('/admin/students');
}

export async function enrolStudent(fd: FormData) {
  const { db } = await adminDb();
  const studentId = required(fd, 'student_id', 'Student');
  const batchId = required(fd, 'batch_id', 'Batch');

  // Enforce batch capacity (max 8 by default).
  const [{ data: batch }, { count }] = await Promise.all([
    db.from('batches').select('capacity, name').eq('id', batchId).single(),
    db.from('enrolments').select('id', { count: 'exact', head: true }).eq('batch_id', batchId).eq('status', 'active'),
  ]);
  if (batch && (count ?? 0) >= batch.capacity) {
    throw new Error(`${batch.name} is full (${batch.capacity} students).`);
  }

  check(
    await db
      .from('enrolments')
      .upsert({ student_id: studentId, batch_id: batchId, status: 'active' }, { onConflict: 'student_id,batch_id' }),
    'enrol student'
  );
  revalidatePath('/admin', 'layout');
}

export async function endEnrolment(fd: FormData) {
  const { db } = await adminDb();
  check(await db.from('enrolments').update({ status: 'ended' }).eq('id', required(fd, 'id', 'Enrolment')), 'end enrolment');
  revalidatePath('/admin', 'layout');
}

export async function addPayment(fd: FormData) {
  const { db } = await adminDb();
  const studentId = required(fd, 'student_id', 'Student');
  const amount = Number.parseFloat(required(fd, 'amount', 'Amount'));
  if (!Number.isFinite(amount) || amount < 0) throw new Error('Amount must be a positive number.');

  check(
    await db.from('payments').insert({
      student_id: studentId,
      amount,
      paid_on: optional(fd, 'paid_on', 10) ?? new Date().toISOString().slice(0, 10),
      period: optional(fd, 'period', 80),
      method: oneOf(text(fd, 'method'), METHOD_VALUES, 'upi'),
      reference: optional(fd, 'reference', 120),
      notes: optional(fd, 'notes', 500),
    }),
    'record payment'
  );
  revalidatePath('/admin', 'layout');
}

export async function deletePayment(fd: FormData) {
  const { db } = await adminDb();
  check(await db.from('payments').delete().eq('id', required(fd, 'id', 'Payment')), 'delete payment');
  revalidatePath('/admin', 'layout');
}
