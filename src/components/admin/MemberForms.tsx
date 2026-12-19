'use client';

import { Check, Copy, KeyRound, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import {
  createMember,
  resetMemberPassword,
  updateMember,
  type MemberActionState,
} from '@/lib/actions/admin/team';
import { MEMBER_ROLES } from '@/lib/admin-constants';
import { adminButton, Field, inputClass } from './ui';

const initial: MemberActionState = { ok: false };

function CredentialBox({ email, password }: { email?: string; password: string }) {
  const [copied, setCopied] = useState(false);
  const text = `eldr. team login\nURL: ${typeof window !== 'undefined' ? window.location.origin : ''}/admin/login\nEmail: ${email ?? ''}\nTemporary password: ${password}`;
  return (
    <div className="rounded-lg border border-emerald-700/20 bg-emerald-50 p-4 text-sm text-emerald-950" role="status">
      <p className="font-semibold">Login ready — share these details with them privately (e.g. WhatsApp):</p>
      <pre className="mt-2 overflow-x-auto rounded-md bg-white p-3 font-mono text-xs whitespace-pre-wrap text-ink">{text}</pre>
      <p className="mt-2 text-xs">
        This password is shown only once. They can change it from <strong>Account</strong> after signing in.
      </p>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        }}
        className={adminButton('secondary', 'mt-3')}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {copied ? 'Copied' : 'Copy login details'}
      </button>
    </div>
  );
}

function ErrorText({ state }: { state: MemberActionState }) {
  if (state.ok || !state.message) return null;
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
      {state.message}
    </p>
  );
}

export function CreateMemberForm({ canCreateAdmins }: { canCreateAdmins: boolean }) {
  const [state, action, pending] = useActionState(createMember, initial);

  if (state.ok && state.tempPassword) {
    return (
      <div className="space-y-4">
        <CredentialBox email={state.email} password={state.tempPassword} />
        <div className="flex gap-2">
          <Link href={`/admin/team/${state.userId}`} className={adminButton('primary')}>
            Open their profile
          </Link>
          <Link href="/admin/team" className={adminButton('secondary')}>
            Back to team
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="@container space-y-5">
      <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
        <Field label="Full name" htmlFor="name">
          <input id="name" name="name" required className={inputClass} />
        </Field>
        <Field label="Email (their login)" htmlFor="email">
          <input id="email" name="email" type="email" required autoComplete="off" className={inputClass} />
        </Field>
        <Field label="Job title" htmlFor="title" hint="e.g. Debate Coach, Operations">
          <input id="title" name="title" className={inputClass} />
        </Field>
        <Field label="Phone / WhatsApp" htmlFor="phone">
          <input id="phone" name="phone" type="tel" className={inputClass} />
        </Field>
        <Field label="Access" htmlFor="role" className="@lg:col-span-2">
          <select id="role" name="role" defaultValue="staff" className={inputClass}>
            {MEMBER_ROLES.filter((r) => canCreateAdmins || r.value === 'staff').map((r) => (
              <option key={r.value} value={r.value}>
                {r.label} — {r.description}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <ErrorText state={state} />
      <button type="submit" disabled={pending} className={adminButton('primary')}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Create login
      </button>
    </form>
  );
}

export interface MemberValues {
  user_id: string;
  name: string;
  title: string | null;
  phone: string | null;
  role: string;
  is_active: boolean;
}

export function EditMemberForm({ member, canManageRoles, isSelf }: { member: MemberValues; canManageRoles: boolean; isSelf: boolean }) {
  const [state, action, pending] = useActionState(updateMember, initial);
  const roleLocked = !canManageRoles || isSelf;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="user_id" value={member.user_id} />
      <Field label="Full name" htmlFor="m-name">
        <input id="m-name" name="name" required defaultValue={member.name} className={inputClass} />
      </Field>
      <Field label="Job title" htmlFor="m-title">
        <input id="m-title" name="title" defaultValue={member.title ?? ''} className={inputClass} />
      </Field>
      <Field label="Phone / WhatsApp" htmlFor="m-phone">
        <input id="m-phone" name="phone" type="tel" defaultValue={member.phone ?? ''} className={inputClass} />
      </Field>
      <Field label="Access" htmlFor="m-role" hint={roleLocked ? (isSelf ? 'You can’t change your own role.' : 'Only an owner can change roles.') : undefined}>
        {roleLocked && <input type="hidden" name="role" value={member.role} />}
        <select id="m-role" name={roleLocked ? undefined : 'role'} defaultValue={member.role} disabled={roleLocked} className={inputClass}>
          {MEMBER_ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </Field>
      <label className="flex items-center gap-2 text-sm font-semibold">
        {isSelf && <input type="hidden" name="is_active" value="on" />}
        <input
          type="checkbox"
          name={isSelf ? undefined : 'is_active'}
          defaultChecked={member.is_active}
          disabled={isSelf}
          className="h-4 w-4 accent-navy-900"
        />
        Active (can sign in)
      </label>
      <ErrorText state={state} />
      {state.ok && state.message && <p className="text-sm text-emerald-800">{state.message}</p>}
      <button type="submit" disabled={pending} className={adminButton('primary')}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Save
      </button>
    </form>
  );
}

export function ResetPasswordForm({ userId }: { userId: string }) {
  const [state, action, pending] = useActionState(resetMemberPassword, initial);
  if (state.ok && state.tempPassword) return <CredentialBox email={state.email} password={state.tempPassword} />;
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm('Generate a new temporary password? Their current password will stop working.')) e.preventDefault();
      }}
    >
      <input type="hidden" name="user_id" value={userId} />
      <p className="text-sm text-navy-900/75">Forgot their password? Generate a new temporary one to share with them.</p>
      <ErrorText state={state} />
      <button type="submit" disabled={pending} className={adminButton('secondary', 'mt-3')}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
        Reset password
      </button>
    </form>
  );
}
