'use server';

import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { istToday } from '@/lib/admin-constants';
import { generateInvoices } from '@/lib/fees';
import { getSettings } from '@/lib/settings';
import { adminDb, check, int, oneOf, optional, required, revalidateSite, text } from './helpers';

export interface GenState {
  ok: boolean;
  message?: string;
}

function refresh() {
  revalidatePath('/admin', 'layout');
  revalidatePath('/portal', 'layout');
}

export async function generateInvoicesAction(_prev: GenState, fd: FormData): Promise<GenState> {
  try {
    const { db } = await adminDb();
    const month = required(fd, 'month', 'Month', 7);
    const { fees } = await getSettings();
    const r = await generateInvoices(db, month, fees.due_day);
    refresh();
    return {
      ok: true,
      message: `${r.created} new bill${r.created === 1 ? '' : 's'} created (${r.considered - r.created} already existed).${
        r.skippedNoFee ? ` ${r.skippedNoFee} enrolment(s) skipped — no fee set for their programme/batch.` : ''
      }`,
    };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, message: e instanceof Error ? e.message : 'Could not generate bills.' };
  }
}

/** Confirm a parent-submitted UPI payment (checked against your bank/UPI app). */
export async function verifyPayment(fd: FormData) {
  const { db, admin } = await adminDb();
  const id = required(fd, 'id', 'Payment');
  const decision = text(fd, 'decision') === 'reject' ? 'rejected' : 'verified';
  const note = optional(fd, 'note', 300);
  if (decision === 'rejected' && !note) throw new Error('Add a reason when rejecting, so the parent knows what to do.');
  const { data: pay } = check(await db.from('payments').select('invoice_id').eq('id', id).single(), 'load payment');
  check(await db.from('payments').update({ status: decision, reviewed_by_name: admin.name, review_note: note }).eq('id', id), 'update payment');
  if (pay.invoice_id) {
    check(
      await db
        .from('invoices')
        .update(decision === 'verified' ? { status: 'paid', paid_at: new Date().toISOString() } : { status: 'due' })
        .eq('id', pay.invoice_id),
      'update invoice'
    );
  }
  refresh();
}

/** Cash / bank transfer received offline → record it and close the invoice. */
export async function markInvoicePaid(fd: FormData) {
  const { db, admin } = await adminDb();
  const id = required(fd, 'id', 'Invoice');
  const { data: inv } = check(await db.from('invoices').select('student_id, amount, description').eq('id', id).single(), 'load invoice');
  check(
    await db.from('payments').insert({
      student_id: inv.student_id,
      invoice_id: id,
      amount: inv.amount,
      paid_on: istToday(),
      period: inv.description,
      method: oneOf(text(fd, 'method'), ['cash', 'bank', 'upi', 'card', 'other'] as const, 'cash'),
      reference: optional(fd, 'reference', 120),
      status: 'verified',
      reviewed_by_name: admin.name,
    }),
    'record payment'
  );
  check(await db.from('invoices').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', id), 'close invoice');
  refresh();
}

export async function cancelInvoice(fd: FormData) {
  const { db } = await adminDb();
  check(await db.from('invoices').update({ status: 'cancelled' }).eq('id', required(fd, 'id', 'Invoice')), 'cancel invoice');
  refresh();
}

/** One-off bill (e.g. a bootcamp) for a single student. */
export async function createInvoice(fd: FormData) {
  const { db } = await adminDb();
  const amount = Number.parseFloat(required(fd, 'amount', 'Amount'));
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Amount must be more than 0.');
  const ym = istToday().slice(0, 7).replace('-', '');
  check(
    await db.from('invoices').insert({
      number: `ELDR-${ym}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      student_id: required(fd, 'student_id', 'Student'),
      batch_id: optional(fd, 'batch_id', 64),
      description: required(fd, 'description', 'Description', 160),
      period_key: `manual-${Date.now()}`,
      amount,
      due_date: required(fd, 'due_date', 'Due date', 10),
    }),
    'create bill'
  );
  refresh();
}

export async function saveSettings(fd: FormData) {
  const { db } = await adminDb();
  const vpa = required(fd, 'vpa', 'UPI ID', 100).trim();
  if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(vpa)) throw new Error('That doesn’t look like a UPI ID (e.g. name@okhdfcbank).');
  const rows = [
    { key: 'upi', value: { vpa, payee: required(fd, 'payee', 'Payee name', 80), note: optional(fd, 'note', 120) ?? '' }, updated_at: new Date().toISOString() },
    {
      key: 'fees',
      value: { due_day: Math.min(Math.max(int(fd, 'due_day', 7), 1), 28), reminder_days_before: Math.min(Math.max(int(fd, 'reminder_days_before', 3), 0), 14) },
      updated_at: new Date().toISOString(),
    },
  ];
  check(await db.from('site_settings').upsert(rows), 'save settings');
  revalidateSite();
  refresh();
}
