'use client';

import { CheckCircle2, Copy, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { submitPayment, type PayState } from '@/lib/actions/portal';
import { adminButton, Field, inputClass } from '../admin/ui';

export function CopyText({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-navy-900/15 bg-white px-3 py-1.5 text-sm font-semibold hover:border-navy-900/40"
    >
      {done ? <CheckCircle2 className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
      {done ? 'Copied' : label}
    </button>
  );
}

const initial: PayState = { ok: false };

/** Step 2: after paying, the parent reports the UPI reference (+ optional screenshot). */
export function PayForm({ invoiceId }: { invoiceId: string }) {
  const [state, action, pending] = useActionState(submitPayment, initial);
  if (state.ok) {
    return (
      <div className="rounded-xl bg-emerald-50 p-5 text-emerald-950" role="status">
        <p className="flex items-center gap-2 font-bold">
          <CheckCircle2 className="h-5 w-5" /> Payment submitted
        </p>
        <p className="mt-1 text-sm">{state.message}</p>
        <Link href="/portal/fees" className={adminButton('secondary', 'mt-3')}>
          Back to fees
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="invoice_id" value={invoiceId} />
      <Field label="UPI reference / UTR number" htmlFor="utr" hint="Find it in your UPI app under this payment’s details — usually 12 digits.">
        <input id="utr" name="utr" required inputMode="text" autoComplete="off" placeholder="e.g. 412345678901" className={`${inputClass} font-mono tracking-wider`} />
      </Field>
      <Field label="Payment screenshot (optional)" htmlFor="proof">
        <input id="proof" name="proof" type="file" accept="image/*" className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-navy-900 file:px-3 file:py-1.5 file:text-white`} />
      </Field>
      {state.message && !state.ok && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className={adminButton('primary', 'w-full py-3')}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        I’ve paid — submit for confirmation
      </button>
    </form>
  );
}
