'use server';

import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { createServiceClient } from '@/lib/supabase/service';
import { adminDb, oneOf, optional, required, text } from './helpers';

export interface MemberActionState {
  ok: boolean;
  message?: string;
  /** Shown once to the admin, never stored. */
  tempPassword?: string;
  email?: string;
  userId?: string;
}

const ROLES = ['staff', 'admin', 'owner'] as const;

function tempPassword() {
  // 12 chars, URL-safe, easy to read out
  return randomBytes(9).toString('base64url');
}

function service() {
  const svc = createServiceClient();
  if (!svc) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured.');
  return svc;
}

export async function createMember(_prev: MemberActionState, fd: FormData): Promise<MemberActionState> {
  try {
    const { admin } = await adminDb();
    const email = required(fd, 'email', 'Email', 160).toLowerCase();
    const name = required(fd, 'name', 'Name', 120);
    const role = oneOf(text(fd, 'role'), ROLES, 'staff');
    if (role !== 'staff' && admin.role !== 'owner') {
      return { ok: false, message: 'Only an owner can create admins or owners.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: 'Enter a valid email.' };

    const svc = service();
    const password = tempPassword();
    const { data, error } = await svc.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) {
      return {
        ok: false,
        message: /already/i.test(error.message) ? 'An account with this email already exists.' : error.message,
      };
    }

    const { error: insertError } = await svc.from('admin_users').insert({
      user_id: data.user.id,
      name,
      email,
      role,
      title: optional(fd, 'title', 120),
      phone: optional(fd, 'phone', 30),
      is_active: true,
    });
    if (insertError) {
      await svc.auth.admin.deleteUser(data.user.id); // roll back the half-created login
      return { ok: false, message: insertError.message };
    }

    revalidatePath('/admin/team');
    return { ok: true, tempPassword: password, email, userId: data.user.id };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, message: e instanceof Error ? e.message : 'Something went wrong.' };
  }
}

export async function updateMember(_prev: MemberActionState, fd: FormData): Promise<MemberActionState> {
  try {
    const { admin } = await adminDb();
    const userId = required(fd, 'user_id', 'Member');
    const svc = service();
    const { data: target } = await svc.from('admin_users').select('role').eq('user_id', userId).single();
    if (!target) return { ok: false, message: 'Member not found.' };

    const role = oneOf(text(fd, 'role'), ROLES, target.role);
    const isActive = fd.get('is_active') === 'on';
    const touchesPrivileged = target.role !== 'staff' || role !== 'staff';
    if (touchesPrivileged && admin.role !== 'owner' && (role !== target.role || !isActive)) {
      return { ok: false, message: 'Only an owner can change an admin’s role or deactivate them.' };
    }
    if (userId === admin.userId && (!isActive || role !== admin.role)) {
      return { ok: false, message: 'You can’t deactivate yourself or change your own role.' };
    }

    const { error } = await svc
      .from('admin_users')
      .update({
        name: required(fd, 'name', 'Name', 120),
        title: optional(fd, 'title', 120),
        phone: optional(fd, 'phone', 30),
        role,
        is_active: isActive,
      })
      .eq('user_id', userId);
    if (error) return { ok: false, message: error.message };

    // Block / unblock sign-in at the auth level too.
    await svc.auth.admin.updateUserById(userId, { ban_duration: isActive ? 'none' : '876000h' });

    revalidatePath('/admin', 'layout');
    return { ok: true, message: 'Saved.' };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, message: e instanceof Error ? e.message : 'Something went wrong.' };
  }
}

export async function resetMemberPassword(_prev: MemberActionState, fd: FormData): Promise<MemberActionState> {
  try {
    const { admin } = await adminDb();
    const userId = required(fd, 'user_id', 'Member');
    const svc = service();
    const { data: target } = await svc.from('admin_users').select('role, email').eq('user_id', userId).single();
    if (!target) return { ok: false, message: 'Member not found.' };
    if (target.role !== 'staff' && admin.role !== 'owner' && userId !== admin.userId) {
      return { ok: false, message: 'Only an owner can reset an admin’s password.' };
    }
    const password = tempPassword();
    const { error } = await svc.auth.admin.updateUserById(userId, { password });
    if (error) return { ok: false, message: error.message };
    return { ok: true, tempPassword: password, email: target.email ?? undefined };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, message: e instanceof Error ? e.message : 'Something went wrong.' };
  }
}
