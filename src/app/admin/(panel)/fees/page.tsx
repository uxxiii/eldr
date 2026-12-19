import { MessageCircle } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { GenerateBills } from '@/components/admin/GenerateBills';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { adminButton, Badge, Card, Field, formatDate, formatINR, inputClass, PageHeader, StatTile, waLink } from '@/components/admin/ui';
import { cn } from '@/components/ui';
import { cancelInvoice, createInvoice, markInvoicePaid, verifyPayment } from '@/lib/actions/admin/fees';
import { istToday } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { SITE } from '@/lib/site';
import { signedUrls } from '@/lib/storage';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Fees & bills' };

type Inv = {
  id: string;
  number: string;
  description: string;
  amount: number;
  due_date: string;
  status: string;
  created_at: string;
  students: { id: string; name: string; parent_name: string | null; parent_phone: string | null } | null;
};
type PendingPay = {
  id: string;
  amount: number;
  paid_on: string;
  utr: string | null;
  proof_path: string | null;
  created_at: string;
  invoice_id: string | null;
  students: { id: string; name: string } | null;
  invoices: { number: string; description: string } | null;
};

const TABS = [
  { value: 'open', label: 'Open' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'paid', label: 'Paid' },
  { value: 'all', label: 'All' },
];

export default async function FeesPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  await requireAdmin();
  const view = (await searchParams).view ?? 'open';
  const today = istToday();
  const db = await createSessionClient();

  let q = db
    .from('invoices')
    .select('id, number, description, amount, due_date, status, created_at, students(id, name, parent_name, parent_phone)')
    .order('due_date', { ascending: view !== 'paid' })
    .limit(200);
  if (view === 'open') q = q.in('status', ['due', 'pending_verification']);
  if (view === 'overdue') q = q.eq('status', 'due').lt('due_date', today);
  if (view === 'paid') q = q.eq('status', 'paid');

  const monthStart = `${today.slice(0, 7)}-01`;
  const [invRes, pendingRes, dueAgg, monthPaid, studentsRes] = await Promise.all([
    q,
    db
      .from('payments')
      .select('id, amount, paid_on, utr, proof_path, created_at, invoice_id, students(id, name), invoices(number, description)')
      .eq('status', 'pending')
      .order('created_at'),
    db.from('invoices').select('amount, due_date').eq('status', 'due'),
    db.from('payments').select('amount').eq('status', 'verified').gte('paid_on', monthStart),
    db.from('students').select('id, name').eq('status', 'active').order('name'),
  ]);
  const invoices = (invRes.data ?? []) as unknown as Inv[];
  const pending = (pendingRes.data ?? []) as unknown as PendingPay[];
  const dueRows = (dueAgg.data ?? []) as { amount: number; due_date: string }[];
  const outstanding = dueRows.reduce((s, r) => s + Number(r.amount), 0);
  const overdueAmt = dueRows.filter((r) => r.due_date < today).reduce((s, r) => s + Number(r.amount), 0);
  const collected = ((monthPaid.data ?? []) as { amount: number }[]).reduce((s, r) => s + Number(r.amount), 0);
  const proofs = await signedUrls('payment-proofs', pending.map((p) => p.proof_path).filter((x): x is string => !!x));

  const reminder = (i: Inv) => {
    const link = waLink(i.students?.parent_phone);
    if (!link) return null;
    const msg = `Hi ${i.students?.parent_name ?? ''}! A gentle reminder from eldr.: ${i.description} for ${i.students?.name} — ${formatINR(Number(i.amount))}, due ${formatDate(i.due_date)}. Pay in a few taps here: ${SITE.url}/portal/fees. Thank you!`;
    return `${link}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <>
      <PageHeader title="Fees & bills" description="Bills, UPI payment checks and reminders. Prices live in Site content → Programmes and on each batch." />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="To verify" value={pending.length} hint="Parent-submitted UPI payments" />
        <StatTile label="Outstanding" value={formatINR(outstanding)} />
        <StatTile label="Overdue" value={formatINR(overdueAmt)} href="/admin/fees?view=overdue" />
        <StatTile label="Collected this month" value={formatINR(collected)} href="/admin/payments" />
      </div>

      {pending.length > 0 && (
        <Card title={`Payments to verify (${pending.length})`} className="mb-6">
          <p className="mb-3 text-sm text-navy-900/70">Match each UTR / amount against your UPI app or bank statement, then confirm.</p>
          <ul className="divide-y divide-navy-900/8">
            {pending.map((p) => (
              <li key={p.id} className="grid grid-cols-1 gap-3 py-3 lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <p className="font-semibold">
                    {formatINR(Number(p.amount))} · {p.students?.name}{' '}
                    <span className="font-normal text-navy-900/60">· {p.invoices?.description ?? 'Payment'}</span>
                  </p>
                  <p className="text-xs text-navy-900/60">
                    UTR <span className="font-mono font-semibold text-ink">{p.utr ?? '—'}</span> · submitted {formatDate(p.created_at, true)}
                    {p.invoices ? ` · ${p.invoices.number}` : ''}
                    {p.proof_path && proofs.get(p.proof_path) && (
                      <>
                        {' · '}
                        <a href={proofs.get(p.proof_path!)} target="_blank" rel="noreferrer" className="font-semibold underline">
                          View screenshot
                        </a>
                      </>
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <form action={verifyPayment}>
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="decision" value="verify" />
                    <SubmitButton className="py-1.5">Confirm received</SubmitButton>
                  </form>
                  <details className="relative">
                    <summary className={cn(adminButton('ghost', 'py-1.5'), 'list-none [&::-webkit-details-marker]:hidden')}>Reject…</summary>
                    <form action={verifyPayment} className="absolute right-0 z-10 mt-1 w-72 space-y-2 rounded-lg border border-navy-900/15 bg-white p-3 shadow-xl">
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="decision" value="reject" />
                      <label htmlFor={`rj-${p.id}`} className="block text-xs font-semibold">
                        Reason (parent sees this)
                      </label>
                      <textarea id={`rj-${p.id}`} name="note" required rows={2} placeholder="e.g. No payment found with this UTR" className={inputClass} />
                      <SubmitButton variant="danger" className="w-full">
                        Not received
                      </SubmitButton>
                    </form>
                  </details>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card
          title="Bills"
          className="xl:col-span-2"
          action={
            <nav className="flex gap-1">
              {TABS.map((t) => (
                <Link
                  key={t.value}
                  href={`/admin/fees?view=${t.value}`}
                  className={cn('rounded-md px-2.5 py-1 text-xs font-semibold', view === t.value ? 'bg-navy-900 text-white' : 'text-navy-900/70 hover:bg-ice')}
                >
                  {t.label}
                </Link>
              ))}
            </nav>
          }
        >
          {invoices.length === 0 ? (
            <p className="text-sm text-navy-900/60">No bills here.</p>
          ) : (
            <ul className="divide-y divide-navy-900/8">
              {invoices.map((i) => {
                const overdue = i.status === 'due' && i.due_date < today;
                const remind = i.status === 'due' ? reminder(i) : null;
                return (
                  <li key={i.id} className="py-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold">
                          {formatINR(Number(i.amount))} ·{' '}
                          {i.students ? (
                            <Link href={`/admin/students/${i.students.id}`} className="hover:underline">
                              {i.students.name}
                            </Link>
                          ) : (
                            '—'
                          )}
                        </p>
                        <p className="text-xs text-navy-900/60">
                          {i.description} · {i.number} · due {formatDate(i.due_date)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {overdue ? (
                          <Badge tone="red">Overdue</Badge>
                        ) : (
                          <Badge tone={i.status === 'paid' ? 'green' : i.status === 'pending_verification' ? 'blue' : i.status === 'cancelled' ? 'gray' : 'amber'}>
                            {i.status === 'pending_verification' ? 'Verifying' : i.status[0].toUpperCase() + i.status.slice(1)}
                          </Badge>
                        )}
                        {remind && (
                          <a href={remind} target="_blank" rel="noreferrer" className={adminButton('ghost', 'py-1 text-emerald-800')} title="WhatsApp reminder">
                            <MessageCircle className="h-4 w-4" /> Remind
                          </a>
                        )}
                        {(i.status === 'due' || i.status === 'pending_verification') && (
                          <details className="relative">
                            <summary className={cn(adminButton('ghost', 'py-1'), 'list-none [&::-webkit-details-marker]:hidden')}>More…</summary>
                            <div className="absolute right-0 z-10 mt-1 w-64 space-y-2 rounded-lg border border-navy-900/15 bg-white p-3 shadow-xl">
                              <form action={markInvoicePaid} className="space-y-2">
                                <input type="hidden" name="id" value={i.id} />
                                <label htmlFor={`m-${i.id}`} className="block text-xs font-semibold">
                                  Received offline via
                                </label>
                                <select id={`m-${i.id}`} name="method" className={inputClass}>
                                  <option value="cash">Cash</option>
                                  <option value="bank">Bank transfer</option>
                                  <option value="upi">UPI (checked myself)</option>
                                </select>
                                <input name="reference" placeholder="Reference (optional)" className={inputClass} aria-label="Reference" />
                                <SubmitButton className="w-full">Mark paid</SubmitButton>
                              </form>
                              <form action={cancelInvoice}>
                                <input type="hidden" name="id" value={i.id} />
                                <SubmitButton variant="danger" className="w-full" confirm="Cancel this bill?">
                                  Cancel bill
                                </SubmitButton>
                              </form>
                            </div>
                          </details>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Generate monthly bills">
            <GenerateBills defaultMonth={today.slice(0, 7)} />
            <p className="mt-3 text-xs text-navy-900/60">
              Runs automatically on the 1st of each month once deployed on Vercel (see ADMIN_SETUP.md). Set prices in{' '}
              <Link href="/admin/content/programmes" className="underline">
                Site content → Programmes
              </Link>
              , or override per batch.
            </p>
          </Card>
          <Card title="One-off bill">
            <form action={createInvoice} className="space-y-3">
              <Field label="Student" htmlFor="ob-s">
                <select id="ob-s" name="student_id" required className={inputClass}>
                  {((studentsRes.data ?? []) as { id: string; name: string }[]).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="For" htmlFor="ob-d">
                <input id="ob-d" name="description" required placeholder="e.g. IDL Bootcamp · Elite tier" className={inputClass} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Amount (₹)" htmlFor="ob-a">
                  <input id="ob-a" name="amount" type="number" min="1" step="1" required className={inputClass} />
                </Field>
                <Field label="Due" htmlFor="ob-due">
                  <input id="ob-due" name="due_date" type="date" required defaultValue={today} className={inputClass} />
                </Field>
              </div>
              <SubmitButton>Create bill</SubmitButton>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
