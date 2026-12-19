'use client';

import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { adminButton, Field, inputClass } from '@/components/admin/ui';
import { createBrowserSupabase } from '@/lib/supabase/browser';

export function ChangePasswordForm() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (password.length < 10) return setStatus({ ok: false, message: 'Use at least 10 characters.' });
    if (password !== confirm) return setStatus({ ok: false, message: 'The two passwords don’t match.' });
    setBusy(true);
    const { error } = await createBrowserSupabase().auth.updateUser({ password });
    setBusy(false);
    if (error) return setStatus({ ok: false, message: error.message });
    setPassword('');
    setConfirm('');
    setStatus({ ok: true, message: 'Password updated.' });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="New password" htmlFor="new-password" hint="At least 10 characters.">
        <input
          id="new-password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="Confirm new password" htmlFor="confirm-password">
        <input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={inputClass}
        />
      </Field>
      {status && (
        <p role="status" className={`rounded-lg px-3 py-2 text-sm ${status.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>
          {status.message}
        </p>
      )}
      <button type="submit" disabled={busy} className={adminButton('primary')}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Update password
      </button>
    </form>
  );
}
