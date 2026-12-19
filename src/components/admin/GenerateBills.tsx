'use client';

import { Loader2, Receipt } from 'lucide-react';
import { useActionState, useState } from 'react';
import { generateInvoicesAction, type GenState } from '@/lib/actions/admin/fees';
import { adminButton, Field, inputClass } from './ui';

export function GenerateBills({ defaultMonth }: { defaultMonth: string }) {
  const [state, action, pending] = useActionState(generateInvoicesAction, { ok: false } as GenState);
  const [month, setMonth] = useState(defaultMonth);
  return (
    <form action={action} className="space-y-3">
      <Field label="Billing month" htmlFor="gen-month" hint="Creates bills for every active student in an active batch, using each programme’s (or batch’s) fee and cycle. Safe to run twice.">
        <input id="gen-month" name="month" type="month" required value={month} onChange={(e) => setMonth(e.target.value)} className={inputClass} />
      </Field>
      <button type="submit" disabled={pending} className={adminButton('primary')}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Receipt className="h-4 w-4" />} Generate bills
      </button>
      {state.message && (
        <p className={`rounded-lg px-3 py-2 text-sm ${state.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`} role="status">
          {state.message}
        </p>
      )}
    </form>
  );
}
