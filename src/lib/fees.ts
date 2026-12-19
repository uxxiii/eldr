import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';

type Cycle = 'monthly' | 'quarterly' | 'one_time';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2027-01" → { year, month(1-12) } */
function parseMonth(month: string) {
  const [y, m] = month.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) throw new Error('Month must look like 2027-01.');
  return { y, m };
}

/**
 * Creates this period's bills for every active enrolment in an active batch.
 * Fee = batch override, else the programme's fee (matched by programme title). Cycle likewise.
 *  - monthly   → one bill per month           (period "2027-01")
 *  - quarterly → bills in Jan/Apr/Jul/Oct     (period "2027-Q1")
 *  - one_time  → one bill per enrolment, ever (period "once")
 * Safe to run repeatedly: (student, batch, period) is unique, so re-runs never double-bill.
 */
export async function generateInvoices(db: SupabaseClient, month: string, dueDay: number) {
  const { y, m } = parseMonth(month);
  const [{ data: enrolments, error }, { data: programmes }] = await Promise.all([
    db
      .from('enrolments')
      .select('student_id, students!inner(status), batches!inner(id, name, programme, status, fee_amount, fee_cycle)')
      .eq('status', 'active')
      .eq('students.status', 'active')
      .eq('batches.status', 'active'),
    db.from('programmes').select('title, fee_amount, fee_cycle'),
  ]);
  if (error) throw new Error(error.message);
  const progByTitle = new Map(
    ((programmes ?? []) as { title: string; fee_amount: number | null; fee_cycle: Cycle | null }[]).map((p) => [p.title.toLowerCase(), p])
  );

  const due = new Date(Date.UTC(y, m - 1, Math.min(Math.max(dueDay, 1), 28))).toISOString().slice(0, 10);
  const rows: Record<string, unknown>[] = [];
  let skippedNoFee = 0;

  for (const e of (enrolments ?? []) as unknown as {
    student_id: string;
    batches: { id: string; name: string; programme: string | null; fee_amount: number | null; fee_cycle: Cycle | null };
  }[]) {
    const b = e.batches;
    const prog = b.programme ? progByTitle.get(b.programme.toLowerCase()) : undefined;
    const amount = Number(b.fee_amount ?? prog?.fee_amount ?? 0);
    const cycle: Cycle = b.fee_cycle ?? prog?.fee_cycle ?? 'monthly';
    if (!amount) {
      skippedNoFee++;
      continue;
    }
    let periodKey: string;
    let label: string;
    if (cycle === 'monthly') {
      periodKey = `${y}-${String(m).padStart(2, '0')}`;
      label = `${MONTHS[m - 1]} ${y}`;
    } else if (cycle === 'quarterly') {
      if ((m - 1) % 3 !== 0) continue; // bill only at the start of a quarter
      const qn = Math.floor((m - 1) / 3) + 1;
      periodKey = `${y}-Q${qn}`;
      label = `${MONTHS[m - 1]}–${MONTHS[m + 1]} ${y}`;
    } else {
      periodKey = 'once';
      label = 'Programme fee';
    }
    rows.push({
      number: `ELDR-${y}${String(m).padStart(2, '0')}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      student_id: e.student_id,
      batch_id: b.id,
      description: `${b.programme ?? b.name} · ${label}`,
      period_key: periodKey,
      amount,
      due_date: due,
      status: 'due',
    });
  }

  let created = 0;
  for (let i = 0; i < rows.length; i += 200) {
    const { data, error: insErr } = await db
      .from('invoices')
      .upsert(rows.slice(i, i + 200), { onConflict: 'student_id,batch_id,period_key', ignoreDuplicates: true })
      .select('id');
    if (insErr) throw new Error(insErr.message);
    created += data?.length ?? 0;
  }
  return { created, considered: rows.length, skippedNoFee };
}
