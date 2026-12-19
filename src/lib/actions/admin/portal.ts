'use server';

import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { createServiceClient } from '@/lib/supabase/service';
import { adminDb, oneOf, optional, required, text } from './helpers';

export interface PortalLoginState {
  ok: boolean;
  message?: string;
  email?: string;
  tempPassword?: string;
}

function svc() {
  const s = createServiceClient();
  if (!s) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured.');
  return s;
}

async function findUserByEmail(s: ReturnType<typeof svc>, email: string) {
  for (let page = 1; page < 50; page++) {
    const { data, error } = await s.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const u = data.users.find((x) => x.email?.toLowerCase() === email);
    if (u) return u;
    if (data.users.length < 200) return null;
  }
  return null;
}

/**
 * Gives a student or a parent portal access to a student.
 * - New email → creates a login + temporary password (shown once).
 * - Existing parent email → just links another child (siblings share one parent login).
 */
export async function grantPortalAccess(_prev: PortalLoginState, fd: FormData): Promise<PortalLoginState> {
  try {
    await adminDb();
    const s = svc();
    const studentId = required(fd, 'student_id', 'Student');
    const kind = oneOf(text(fd, 'kind'), ['student', 'parent'] as const, 'parent');
    const email = required(fd, 'email', 'Email', 160).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: 'Enter a valid email.' };
    const name = required(fd, 'name', 'Name', 120);

    // Team logins can't double as portal logins.
    const existing = await findUserByEmail(s, email);
    if (existing) {
      const { data: team } = await s.from('admin_users').select('user_id').eq('user_id', existing.id).maybeSingle();
      if (team) return { ok: false, message: 'That email belongs to a team member. Use a different email.' };
    }

    let userId = existing?.id;
    let tempPassword: string | undefined;
    if (!userId) {
      tempPassword = randomBytes(9).toString('base64url');
      const { data, error } = await s.auth.admin.createUser({ email, password: tempPassword, email_confirm: true });
      if (error) return { ok: false, message: error.message };
      userId = data.user.id;
    }

    const { data: acc } = await s.from('portal_accounts').select('kind').eq('user_id', userId).maybeSingle();
    if (acc && acc.kind !== kind) return { ok: false, message: `That email is already a ${acc.kind} login.` };
    if (!acc) {
      const { error } = await s.from('portal_accounts').insert({ user_id: userId, kind, name, email, phone: optional(fd, 'phone', 30) });
      if (error) return { ok: false, message: error.message };
    }
    const { error: linkErr } = await s
      .from('student_access')
      .upsert({ user_id: userId, student_id: studentId, relation: kind === 'student' ? 'self' : 'parent' });
    if (linkErr) return { ok: false, message: linkErr.message };

    revalidatePath(`/admin/students/${studentId}`);
    return {
      ok: true,
      email,
      tempPassword,
      message: tempPassword ? undefined : `${email} already had a login — this child is now linked to it.`,
    };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, message: e instanceof Error ? e.message : 'Something went wrong.' };
  }
}

export async function revokePortalAccess(fd: FormData) {
  await adminDb();
  const s = svc();
  const studentId = required(fd, 'student_id', 'Student');
  const userId = required(fd, 'user_id', 'Login');
  await s.from('student_access').delete().eq('user_id', userId).eq('student_id', studentId);
  // If the login no longer has any child linked, deactivate it.
  const { count } = await s.from('student_access').select('user_id', { count: 'exact', head: true }).eq('user_id', userId);
  if (!count) {
    await s.from('portal_accounts').update({ is_active: false }).eq('user_id', userId);
    await s.auth.admin.updateUserById(userId, { ban_duration: '876000h' });
  }
  revalidatePath(`/admin/students/${studentId}`);
}

export async function resetPortalPassword(_prev: PortalLoginState, fd: FormData): Promise<PortalLoginState> {
  try {
    await adminDb();
    const s = svc();
    const userId = required(fd, 'user_id', 'Login');
    const { data: acc } = await s.from('portal_accounts').select('email').eq('user_id', userId).maybeSingle();
    if (!acc) return { ok: false, message: 'Login not found.' };
    const tempPassword = randomBytes(9).toString('base64url');
    const { error } = await s.auth.admin.updateUserById(userId, { password: tempPassword, ban_duration: 'none' });
    if (error) return { ok: false, message: error.message };
    await s.from('portal_accounts').update({ is_active: true }).eq('user_id', userId);
    return { ok: true, email: acc.email ?? undefined, tempPassword };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, message: e instanceof Error ? e.message : 'Something went wrong.' };
  }
}
