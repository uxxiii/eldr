import type { Metadata } from 'next';
import Link from 'next/link';
import { adminButton, EmptyState, formatDate, formatINR, inputClass, PageHeader, StatTile, Table, td, th } from '@/components/admin/ui';
import { cn } from '@/components/ui';
import { PAYMENT_METHODS } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Payments' };

type Row = {
  id: string;
  amount: number;
  paid_on: string;
  period: string | null;
  method: string | null;
  reference: string | null;
  students: { id: string; name: string } | null;
};

function monthBounds(month: string) {
  const [y, m] = month.split('-').map(Number);
  const start = new Date(Date.UTC(y, m - 1, 1));
  const end = new Date(Date.UTC(y, m, 1));
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const current = new Date().toISOString().slice(0, 7);
  const month = /^\d{4}-\d{2}$/.test(sp.month ?? '') ? sp.month! : current;
  const { start, end } = monthBounds(month);

  const db = await createSessionClient();
  const { data, error } = await db
    .from('payments')
    .select('id, amount, paid_on, period, method, reference, students(id, name)')
    .gte('paid_on', start)
    .lt('paid_on', end)
    .order('paid_on', { ascending: false });
  if (error) throw new Error(error.message);
  const payments = (data ?? []) as unknown as Row[];
  const total = payments.reduce((s, p) => s + Number(p.amount), 0);
  const label = new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });

  const shift = (delta: number) => {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    return d.toISOString().slice(0, 7);
  };

  return (
    <>
      <PageHeader
        title="Payments"
        description="Fees recorded against students. Add payments from a student’s profile."
        actions={
          <form action="/admin/payments" className="flex items-center gap-2">
            <Link href={`/admin/payments?month=${shift(-1)}`} className={adminButton('secondary')} aria-label="Previous month">
              ←
            </Link>
            <label htmlFor="month" className="sr-only">
              Month
            </label>
            <input id="month" name="month" type="month" defaultValue={month} className={cn(inputClass, 'mt-0 w-40')} />
            <button type="submit" className={adminButton('secondary')}>
              Go
            </button>
            <Link href={`/admin/payments?month=${shift(1)}`} className={adminButton('secondary')} aria-label="Next month">
              →
            </Link>
          </form>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label={`Collected · ${label}`} value={formatINR(total)} />
        <StatTile label="Payments" value={payments.length} />
        <StatTile label="Average payment" value={payments.length ? formatINR(total / payments.length) : '—'} />
      </div>

      {payments.length === 0 ? (
        <EmptyState title={`No payments in ${label}`} />
      ) : (
        <Table>
          <thead>
            <tr>
              <th className={th}>Date</th>
              <th className={th}>Student</th>
              <th className={cn(th, 'text-right')}>Amount</th>
              <th className={th}>Period</th>
              <th className={th}>Method</th>
              <th className={th}>Reference</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="hover:bg-ice/60">
                <td className={cn(td, 'whitespace-nowrap')}>{formatDate(p.paid_on)}</td>
                <td className={td}>
                  {p.students ? (
                    <Link href={`/admin/students/${p.students.id}`} className="font-semibold hover:underline">
                      {p.students.name}
                    </Link>
                  ) : (
                    '—'
                  )}
                </td>
                <td className={cn(td, 'text-right font-semibold tabular-nums')}>{formatINR(Number(p.amount))}</td>
                <td className={td}>{p.period ?? '—'}</td>
                <td className={td}>{PAYMENT_METHODS.find((m) => m.value === p.method)?.label ?? '—'}</td>
                <td className={cn(td, 'font-mono text-xs')}>{p.reference ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
