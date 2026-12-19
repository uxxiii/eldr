import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import QRCode from 'qrcode';
import { Badge, Card, formatDate, formatINR, PageHeader } from '@/components/admin/ui';
import { CopyText, PayForm } from '@/components/portal/PayForm';
import { requirePortal } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { createSessionClient } from '@/lib/supabase/server';
import { upiLinks } from '@/lib/upi';

export const metadata: Metadata = { title: 'Pay fees' };

const APPS = [
  { key: 'gpay', label: 'Google Pay', color: 'bg-white text-ink border border-navy-900/15' },
  { key: 'phonepe', label: 'PhonePe', color: 'bg-[#5f259f] text-white' },
  { key: 'paytm', label: 'Paytm', color: 'bg-[#00baf2] text-white' },
  { key: 'generic', label: 'Other UPI app', color: 'bg-ink text-white' },
] as const;

export default async function PayPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePortal();
  if (me.kind !== 'parent') redirect('/portal');
  const { id } = await params;
  const db = await createSessionClient();
  const { data: inv } = await db
    .from('invoices')
    .select('id, number, description, amount, due_date, status, students(name)')
    .eq('id', id)
    .maybeSingle();
  if (!inv) notFound();
  const invoice = inv as unknown as { id: string; number: string; description: string; amount: number; due_date: string; status: string; students: { name: string } | null };
  const { upi } = await getSettings();
  const amount = Number(invoice.amount);
  const links = upiLinks({ vpa: upi.vpa, payee: upi.payee, amount, note: `eldr ${invoice.number}` });
  // Server-rendered QR (SVG) with the amount and invoice number prefilled.
  const qrSvg = await QRCode.toString(links.generic, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0a1b33', light: '#ffffff' } });

  const done = invoice.status === 'paid' || invoice.status === 'cancelled';

  return (
    <>
      <PageHeader
        back={{ href: '/portal/fees', label: 'Fees & payments' }}
        title={`Pay ${formatINR(amount)}`}
        description={`${invoice.students?.name ?? ''} · ${invoice.description} · due ${formatDate(invoice.due_date)}`}
      />

      {done ? (
        <Card>
          <Badge tone={invoice.status === 'paid' ? 'green' : 'gray'}>{invoice.status === 'paid' ? 'Paid' : 'Cancelled'}</Badge>
          <p className="mt-2 text-sm text-navy-900/75">Nothing to pay on this bill.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card title="1 · Pay with UPI">
            <div className="flex flex-col items-center text-center">
              <div className="w-60 rounded-2xl border border-navy-900/10 bg-white p-3 sm:w-64" dangerouslySetInnerHTML={{ __html: qrSvg }} aria-label="UPI QR code" role="img" />
              <p className="mt-3 text-2xl font-black tabular-nums">{formatINR(amount)}</p>
              <p className="text-sm text-navy-900/70">
                to <strong>{upi.payee}</strong> · {upi.vpa}
              </p>
              <p className="mt-1 text-xs text-navy-900/55">{upi.note || 'Scan with any UPI app'} — the amount is filled in for you.</p>
            </div>

            <p className="mt-6 text-sm font-semibold">On your phone? Open your app directly:</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {APPS.map((a) => (
                <a key={a.key} href={links[a.key]} className={`inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-sm font-bold ${a.color}`}>
                  {a.label}
                </a>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <CopyText value={upi.vpa} label="Copy UPI ID" />
              <CopyText value={amount.toFixed(0)} label="Copy amount" />
            </div>
            <p className="mt-3 text-xs text-navy-900/55">
              If an app doesn’t open with the amount filled in, scan the QR or pay to the UPI ID above and enter {formatINR(amount)}. Add “
              {invoice.number}” in the note if you can.
            </p>
          </Card>

          <Card title="2 · Confirm your payment">
            {invoice.status === 'pending_verification' && (
              <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                You’ve already submitted a payment for this bill — we’re verifying it. Submit again only if that one failed.
              </p>
            )}
            <PayForm invoiceId={invoice.id} />
          </Card>
        </div>
      )}
    </>
  );
}
