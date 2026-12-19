import { IndianRupee } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { adminButton, Badge, Card, EmptyState, formatDate, formatINR, PageHeader, StatTile } from '@/components/admin/ui';
import { requirePortal } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Fees & payments' };

type Inv = { id: string; number: string; description: string; amount: number; due_date: string; status: string; student_id: string; paid_at: string | null };
type Pay = { id: string; amount: number; paid_on: string; method: string | null; utr: string | null; status: string; review_note: string | null; period: string | null };

const STATUS = {
  due: { label: 'Due', tone: 'amber' },
  pending_verification: { label: 'Being verified', tone: 'blue' },
  paid: { label: 'Paid', tone: 'green' },
  cancelled: { label: 'Cancelled', tone: 'gray' },
} as const;

export default async function PortalFees() {
  const me = await requirePortal();
  if (me.kind !== 'parent') redirect('/portal');
  const db = await createSessionClient();
  const [{ data: invData }, { data: payData }] = await Promise.all([
    db.from('invoices').select('id, number, description, amount, due_date, status, student_id, paid_at').neq('status', 'cancelled').order('due_date', { ascending: false }),
    db.from('payments').select('id, amount, paid_on, method, utr, status, review_note, period').order('paid_on', { ascending: false }).limit(30),
  ]);
  const invoices = (invData ?? []) as Inv[];
  const payments = (payData ?? []) as Pay[];
  const open = invoices.filter((i) => i.status === 'due' || i.status === 'pending_verification');
  const due = invoices.filter((i) => i.status === 'due').reduce((s, i) => s + Number(i.amount), 0);
  const paidYear = payments.filter((p) => p.status === 'verified' && p.paid_on.startsWith(String(new Date().getFullYear()))).reduce((s, p) => s + Number(p.amount), 0);
  const nameOf = new Map(me.students.map((s) => [s.id, s.name]));
  const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

  return (
    <>
      <PageHeader title="Fees & payments" description="Pay by UPI in a few taps. We confirm every payment within a working day." />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatTile label="Due now" value={due ? formatINR(due) : '₹0'} />
        <StatTile label="Bills open" value={open.length} />
        <StatTile label={`Paid in ${new Date().getFullYear()}`} value={formatINR(paidYear)} />
      </div>

      <Card title="Bills">
        {invoices.length === 0 ? (
          <EmptyState title="No bills yet" />
        ) : (
          <ul className="divide-y divide-navy-900/8">
            {invoices.map((i) => {
              const s = STATUS[i.status as keyof typeof STATUS] ?? STATUS.due;
              const overdue = i.status === 'due' && i.due_date < today;
              return (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">
                      {formatINR(Number(i.amount))} <span className="font-normal text-navy-900/60">· {nameOf.get(i.student_id)}</span>
                    </p>
                    <p className="text-xs text-navy-900/60">
                      {i.description} · {i.number} · {i.status === 'paid' ? `paid ${formatDate(i.paid_at)}` : `due ${formatDate(i.due_date)}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {overdue ? <Badge tone="red">Overdue</Badge> : <Badge tone={s.tone}>{s.label}</Badge>}
                    {i.status === 'due' && (
                      <Link href={`/portal/pay/${i.id}`} className={adminButton('primary', 'py-1.5')}>
                        <IndianRupee className="h-4 w-4" /> Pay
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {payments.length > 0 && (
        <Card title="Payment history" className="mt-6">
          <ul className="divide-y divide-navy-900/8">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <div>
                  <p className="text-sm font-semibold">
                    {formatINR(Number(p.amount))} · {formatDate(p.paid_on)}
                  </p>
                  <p className="text-xs text-navy-900/60">
                    {[p.period, p.method?.toUpperCase(), p.utr && `Ref ${p.utr}`].filter(Boolean).join(' · ')}
                  </p>
                  {p.status === 'rejected' && p.review_note && <p className="mt-1 text-xs text-red-800">Not confirmed: {p.review_note}</p>}
                </div>
                <Badge tone={p.status === 'verified' ? 'green' : p.status === 'rejected' ? 'red' : 'blue'}>
                  {p.status === 'verified' ? 'Confirmed' : p.status === 'rejected' ? 'Not confirmed' : 'Being verified'}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
