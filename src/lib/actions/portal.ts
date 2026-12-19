'use server';

import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { istToday } from '@/lib/admin-constants';
import { requirePortal } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export interface PayState {
  ok: boolean;
  message?: string;
}

/** Parent reports a UPI payment for an invoice → "pending verification" until an admin confirms. */
export async function submitPayment(_prev: PayState, fd: FormData): Promise<PayState> {
  try {
    const me = await requirePortal();
    if (me.kind !== 'parent') return { ok: false, message: 'Only a parent account can submit payments.' };
    const db = await createSessionClient();

    const invoiceId = String(fd.get('invoice_id') ?? '');
    const utr = String(fd.get('utr') ?? '').replace(/\s+/g, '').toUpperCase();
    if (!/^[A-Z0-9]{10,22}$/.test(utr)) {
      return { ok: false, message: 'Enter the UPI reference / UTR number from your payment app (usually 12 digits).' };
    }

    // RLS only returns invoices for this parent's children.
    const { data: inv } = await db.from('invoices').select('id, student_id, amount, status, description').eq('id', invoiceId).maybeSingle();
    if (!inv) return { ok: false, message: 'Invoice not found.' };
    if (inv.status === 'paid') return { ok: false, message: 'This invoice is already paid.' };
    if (inv.status === 'cancelled') return { ok: false, message: 'This invoice was cancelled.' };

    // Optional screenshot → private bucket under the parent's own folder.
    let proofPath: string | null = null;
    const file = fd.get('proof');
    if (file instanceof File && file.size > 0) {
      if (file.size > 5 * 1024 * 1024) return { ok: false, message: 'Screenshot must be under 5 MB.' };
      if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type)) return { ok: false, message: 'Screenshot must be an image.' };
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      proofPath = `${me.userId}/${inv.id}-${Date.now()}.${ext}`;
      const { error: upErr } = await db.storage.from('payment-proofs').upload(proofPath, file, { contentType: file.type });
      if (upErr) return { ok: false, message: `Upload failed: ${upErr.message}` };
    }

    const { error } = await db.from('payments').insert({
      student_id: inv.student_id,
      invoice_id: inv.id,
      amount: inv.amount,
      paid_on: istToday(),
      period: inv.description,
      method: 'upi',
      reference: utr,
      utr,
      proof_path: proofPath,
      status: 'pending',
    });
    if (error) return { ok: false, message: error.message };

    revalidatePath('/portal', 'layout');
    revalidatePath('/admin', 'layout');
    return { ok: true, message: 'Thank you! We’ve received your payment details — the eldr. team will confirm shortly.' };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, message: e instanceof Error ? e.message : 'Something went wrong.' };
  }
}
