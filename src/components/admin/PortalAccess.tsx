'use client';

import { Check, Copy, KeyRound, Loader2 } from 'lucide-react';
import { useActionState, useState } from 'react';
import { grantPortalAccess, resetPortalPassword, revokePortalAccess, type PortalLoginState } from '@/lib/actions/admin/portal';
import { SubmitButton } from './SubmitButton';
import { adminButton, Badge, Field, inputClass } from './ui';

const initial: PortalLoginState = { ok: false };

function Credentials({ email, password }: { email?: string; password: string }) {
  const [copied, setCopied] = useState(false);
  const text = `eldr. student portal\nLogin: ${typeof window !== 'undefined' ? window.location.origin : ''}/login\nEmail: ${email ?? ''}\nTemporary password: ${password}`;
  return (
    <div className="rounded-lg border border-emerald-700/20 bg-emerald-50 p-3 text-sm text-emerald-950" role="status">
      <pre className="overflow-x-auto rounded bg-white p-2 font-mono text-xs whitespace-pre-wrap text-ink">{text}</pre>
      <p className="mt-1 text-xs">Shown once — send it on WhatsApp. They can change it under Account.</p>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        }}
        className={adminButton('secondary', 'mt-2')}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy login details'}
      </button>
    </div>
  );
}

export interface LinkedLogin {
  user_id: string;
  name: string;
  email: string | null;
  kind: 'student' | 'parent';
  is_active: boolean;
}

function ResetButton({ userId }: { userId: string }) {
  const [state, action, pending] = useActionState(resetPortalPassword, initial);
  if (state.ok && state.tempPassword) return <Credentials email={state.email} password={state.tempPassword} />;
  return (
    <form action={action}>
      <input type="hidden" name="user_id" value={userId} />
      <button type="submit" disabled={pending} className={adminButton('ghost', 'py-1')} title="Generate a new temporary password">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Reset password
      </button>
      {state.message && !state.ok && <p className="text-xs text-red-700">{state.message}</p>}
    </form>
  );
}

export function PortalAccess({
  studentId,
  studentName,
  defaults,
  linked,
}: {
  studentId: string;
  studentName: string;
  defaults: { parentName?: string | null; parentEmail?: string | null; parentPhone?: string | null };
  linked: LinkedLogin[];
}) {
  const [state, action, pending] = useActionState(grantPortalAccess, initial);
  const [kind, setKind] = useState<'parent' | 'student'>(linked.some((l) => l.kind === 'parent') ? 'student' : 'parent');

  return (
    <div className="space-y-4">
      {linked.length > 0 ? (
        <ul className="divide-y divide-navy-900/8">
          {linked.map((l) => (
            <li key={l.user_id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  {l.name} <Badge tone={l.kind === 'parent' ? 'violet' : 'blue'}>{l.kind}</Badge> {!l.is_active && <Badge tone="red">Off</Badge>}
                </p>
                <p className="truncate text-xs text-navy-900/60">{l.email}</p>
              </div>
              <div className="flex items-center gap-1">
                <ResetButton userId={l.user_id} />
                <form action={revokePortalAccess}>
                  <input type="hidden" name="student_id" value={studentId} />
                  <input type="hidden" name="user_id" value={l.user_id} />
                  <SubmitButton variant="ghost" className="py-1 text-red-700" confirm={`Remove ${l.name}'s access to ${studentName}?`}>
                    Remove
                  </SubmitButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-navy-900/60">No portal logins yet.</p>
      )}

      {state.ok && state.tempPassword ? (
        <Credentials email={state.email} password={state.tempPassword} />
      ) : (
        <form action={action} className="space-y-3 rounded-lg bg-ice p-3">
          <input type="hidden" name="student_id" value={studentId} />
          <div className="flex rounded-lg border border-navy-900/15 bg-white p-0.5 text-sm" role="radiogroup" aria-label="Login type">
            {(['parent', 'student'] as const).map((k) => (
              <label key={k} className={`flex-1 cursor-pointer rounded-md px-3 py-1.5 text-center font-semibold capitalize ${kind === k ? 'bg-navy-900 text-white' : 'text-navy-900/70'}`}>
                <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
                {k} login
              </label>
            ))}
          </div>
          <Field label="Name" htmlFor={`pa-name-${kind}`}>
            <input
              key={`n-${kind}`}
              id={`pa-name-${kind}`}
              name="name"
              required
              defaultValue={kind === 'parent' ? (defaults.parentName ?? '') : studentName}
              className={inputClass}
            />
          </Field>
          <Field label="Email (their login)" htmlFor={`pa-email-${kind}`} hint={kind === 'parent' ? 'Use the same email for siblings — one parent login sees all their children.' : undefined}>
            <input key={`e-${kind}`} id={`pa-email-${kind}`} name="email" type="email" required defaultValue={kind === 'parent' ? (defaults.parentEmail ?? '') : ''} className={inputClass} />
          </Field>
          {kind === 'parent' && (
            <Field label="Phone / WhatsApp" htmlFor="pa-phone">
              <input id="pa-phone" name="phone" type="tel" defaultValue={defaults.parentPhone ?? ''} className={inputClass} />
            </Field>
          )}
          {state.message && (
            <p className={`rounded-lg px-3 py-2 text-sm ${state.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{state.message}</p>
          )}
          <button type="submit" disabled={pending} className={adminButton('primary')}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} Give {kind} access
          </button>
        </form>
      )}
    </div>
  );
}
