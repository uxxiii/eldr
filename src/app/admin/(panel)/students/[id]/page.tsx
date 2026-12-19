import { MessageCircle } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PortalAccess, type LinkedLogin } from '@/components/admin/PortalAccess';
import { StudentForm } from '@/components/admin/StudentForm';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { adminButton, Badge, Card, Field, formatDate, formatINR, inputClass, PageHeader, waLink } from '@/components/admin/ui';
import { addPayment, deletePayment, deleteStudent, endEnrolment, enrolStudent } from '@/lib/actions/admin/students';
import { PAYMENT_METHODS, STUDENT_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Student' };

type Enrolment = { id: string; status: string; enrolled_on: string; batches: { id: string; name: string; schedule: string | null } | null };
type Payment = { id: string; amount: number; paid_on: string; period: string | null; method: string | null; reference: string | null };
type Batch = { id: string; name: string; capacity: number; enrolments: { status: string }[] };

export default async function StudentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; new?: string }>;
}) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const db = await createSessionClient();

  const [{ data: student }, { data: enrolmentData }, { data: paymentData }, { data: batchData }, { data: accessData }] = await Promise.all([
    db.from('students').select('*').eq('id', id).maybeSingle(),
    db.from('enrolments').select('id, status, enrolled_on, batches(id, name, schedule)').eq('student_id', id).order('enrolled_on', { ascending: false }),
    db.from('payments').select('id, amount, paid_on, period, method, reference, status').eq('student_id', id).order('paid_on', { ascending: false }),
    db.from('batches').select('id, name, capacity, enrolments(status)').neq('status', 'completed').order('name'),
    db.from('student_access').select('portal_accounts(user_id, name, email, kind, is_active)').eq('student_id', id),
  ]);
  if (!student) notFound();

  const enrolments = (enrolmentData ?? []) as unknown as Enrolment[];
  const payments = (paymentData ?? []) as Payment[];
  const batches = (batchData ?? []) as unknown as Batch[];
  const activeBatchIds = new Set(enrolments.filter((e) => e.status === 'active').map((e) => e.batches?.id));
  const totalPaid = payments.filter((p) => (p as { status?: string }).status !== 'rejected' && (p as { status?: string }).status !== 'pending').reduce((sum, p) => sum + Number(p.amount), 0);
  const linked = ((accessData ?? []) as unknown as { portal_accounts: LinkedLogin | null }[]).map((a) => a.portal_accounts).filter((x): x is LinkedLogin => !!x);
  const meta = statusMeta(STUDENT_STATUSES, student.status);
  const wa = waLink(student.parent_phone);

  return (
    <>
      <PageHeader
        back={{ href: '/admin/students', label: 'Students' }}
        title={student.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <Badge tone={meta.tone}>{meta.label}</Badge>
            {student.grade && <span>{student.grade}</span>}
            {student.lead_id && (
              <Link href={`/admin/leads/${student.lead_id}`} className="underline">
                View original lead
              </Link>
            )}
          </span>
        }
        actions={
          wa && (
            <a href={wa} target="_blank" rel="noreferrer" className={adminButton('primary')}>
              <MessageCircle className="h-4 w-4" /> WhatsApp parent
            </a>
          )
        }
      />

      {(sp.saved || sp.new) && (
        <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {sp.new ? 'Student created. Add them to a batch below.' : 'Changes saved.'}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Batches">
            <ul className="divide-y divide-navy-900/8">
              {enrolments.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    {e.batches ? (
                      <Link href={`/admin/batches/${e.batches.id}`} className="font-semibold hover:underline">
                        {e.batches.name}
                      </Link>
                    ) : (
                      <span className="font-semibold">Deleted batch</span>
                    )}
                    <p className="text-xs text-navy-900/60">
                      {e.batches?.schedule ?? ''} · since {formatDate(e.enrolled_on)}
                    </p>
                  </div>
                  {e.status === 'active' ? (
                    <form action={endEnrolment}>
                      <input type="hidden" name="id" value={e.id} />
                      <SubmitButton variant="ghost" confirm="Remove the student from this batch?">
                        Remove from batch
                      </SubmitButton>
                    </form>
                  ) : (
                    <Badge>Ended</Badge>
                  )}
                </li>
              ))}
              {enrolments.length === 0 && <li className="py-2 text-sm text-navy-900/60">Not enrolled in any batch yet.</li>}
            </ul>

            <form action={enrolStudent} className="mt-4 flex flex-col gap-2 border-t border-navy-900/8 pt-4 sm:flex-row sm:items-end">
              <input type="hidden" name="student_id" value={student.id} />
              <Field label="Add to batch" htmlFor="batch_id" className="flex-1">
                <select id="batch_id" name="batch_id" required className={inputClass} defaultValue="">
                  <option value="" disabled>
                    Choose a batch…
                  </option>
                  {batches
                    .filter((b) => !activeBatchIds.has(b.id))
                    .map((b) => {
                      const filled = b.enrolments.filter((x) => x.status === 'active').length;
                      return (
                        <option key={b.id} value={b.id} disabled={filled >= b.capacity}>
                          {b.name} ({filled}/{b.capacity}){filled >= b.capacity ? ' — full' : ''}
                        </option>
                      );
                    })}
                </select>
              </Field>
              <SubmitButton>Enrol</SubmitButton>
            </form>
          </Card>

          <Card title="Payments" action={<span className="text-sm font-semibold">Total {formatINR(totalPaid)}</span>}>
            <ul className="divide-y divide-navy-900/8">
              {payments.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold tabular-nums">{formatINR(Number(p.amount))}</p>
                    <p className="text-xs text-navy-900/60">
                      {formatDate(p.paid_on)}
                      {p.period ? ` · ${p.period}` : ''}
                      {p.method ? ` · ${PAYMENT_METHODS.find((m) => m.value === p.method)?.label}` : ''}
                      {p.reference ? ` · Ref ${p.reference}` : ''}
                    </p>
                  </div>
                  <form action={deletePayment}>
                    <input type="hidden" name="id" value={p.id} />
                    <SubmitButton variant="ghost" confirm="Delete this payment record?">
                      Delete
                    </SubmitButton>
                  </form>
                </li>
              ))}
              {payments.length === 0 && <li className="py-2 text-sm text-navy-900/60">No payments recorded.</li>}
            </ul>

            <form action={addPayment} className="mt-4 grid grid-cols-1 gap-3 border-t border-navy-900/8 pt-4 sm:grid-cols-3">
              <input type="hidden" name="student_id" value={student.id} />
              <Field label="Amount (₹)" htmlFor="amount">
                <input id="amount" name="amount" type="number" min="0" step="1" required className={inputClass} />
              </Field>
              <Field label="Paid on" htmlFor="paid_on">
                <input id="paid_on" name="paid_on" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className={inputClass} />
              </Field>
              <Field label="Method" htmlFor="method">
                <select id="method" name="method" className={inputClass}>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Period" htmlFor="period">
                <input id="period" name="period" placeholder="e.g. Jan–Mar 2027" className={inputClass} />
              </Field>
              <Field label="Reference" htmlFor="reference">
                <input id="reference" name="reference" placeholder="UPI txn ID" className={inputClass} />
              </Field>
              <div className="flex items-end">
                <SubmitButton className="w-full">Record payment</SubmitButton>
              </div>
            </form>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Portal access">
            <PortalAccess
              studentId={student.id}
              studentName={student.name}
              defaults={{ parentName: student.parent_name, parentEmail: student.parent_email, parentPhone: student.parent_phone }}
              linked={linked}
            />
          </Card>
          <Card title="Profile">
            <StudentForm student={student} />
          </Card>
          <Card title="Danger zone">
            <form action={deleteStudent}>
              <input type="hidden" name="id" value={student.id} />
              <p className="text-sm text-navy-900/75">
                Deletes the student, their enrolments and payment records. Usually you want status “Left” instead.
              </p>
              <SubmitButton variant="danger" className="mt-3" confirm={`Permanently delete ${student.name}?`}>
                Delete student
              </SubmitButton>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
