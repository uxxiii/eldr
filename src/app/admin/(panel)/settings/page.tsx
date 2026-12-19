import type { Metadata } from 'next';
import QRCode from 'qrcode';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Card, Field, inputClass, PageHeader } from '@/components/admin/ui';
import { saveSettings } from '@/lib/actions/admin/fees';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { upiLinks } from '@/lib/upi';

export const metadata: Metadata = { title: 'Payment settings' };
export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  await requireAdmin();
  const { upi, fees } = await getSettings();
  const sample = await QRCode.toString(upiLinks({ vpa: upi.vpa, payee: upi.payee, amount: 1, note: 'eldr test' }).generic, {
    type: 'svg',
    margin: 1,
    color: { dark: '#0a1b33', light: '#ffffff' },
  });

  return (
    <>
      <PageHeader title="Payment settings" description="Where parents’ UPI payments go, and when bills fall due." />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title="UPI & billing" className="xl:col-span-2">
          <form action={saveSettings} className="@container space-y-4">
            <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
              <Field label="UPI ID (VPA)" htmlFor="vpa" hint="e.g. 9661063981@ptaxis — every QR and app button pays this ID.">
                <input id="vpa" name="vpa" required defaultValue={upi.vpa} className={`${inputClass} font-mono`} />
              </Field>
              <Field label="Payee name" htmlFor="payee" hint="Shown to parents and inside their UPI app.">
                <input id="payee" name="payee" required defaultValue={upi.payee} className={inputClass} />
              </Field>
              <Field label="Note under the QR" htmlFor="note" className="@lg:col-span-2">
                <input id="note" name="note" defaultValue={upi.note} className={inputClass} />
              </Field>
              <Field label="Bills due on day" htmlFor="due_day" hint="Day of the month (1–28).">
                <input id="due_day" name="due_day" type="number" min={1} max={28} defaultValue={fees.due_day} className={inputClass} />
              </Field>
              <Field label="Remind parents (days before due)" htmlFor="rem" hint="Used by the portal banner and reminders.">
                <input id="rem" name="reminder_days_before" type="number" min={0} max={14} defaultValue={fees.reminder_days_before} className={inputClass} />
              </Field>
            </div>
            <SubmitButton>Save settings</SubmitButton>
          </form>
        </Card>
        <Card title="Test QR (₹1)">
          <div className="mx-auto w-48" dangerouslySetInnerHTML={{ __html: sample }} role="img" aria-label="Test UPI QR for ₹1" />
          <p className="mt-3 text-center text-xs text-navy-900/60">
            Scan with your phone to check it opens your UPI app paying <strong>{upi.payee}</strong> ₹1. Don’t complete the payment.
          </p>
        </Card>
      </div>
    </>
  );
}
