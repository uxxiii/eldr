import 'server-only';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { isSupabaseConfigured } from './supabase/env';
import { createSessionClient } from './supabase/server';

export type MemberRole = 'owner' | 'admin' | 'staff';
/** @deprecated use MemberRole */
export type AdminRole = MemberRole;

export interface MemberSession {
  userId: string;
  email: string;
  name: string;
  title: string | null;
  role: MemberRole;
  isAdmin: boolean;
}
/** @deprecated use MemberSession */
export type AdminSession = MemberSession;

/** The signed-in, active team member (any role), or null. Cached per request. */
export const getMember = cache(async (): Promise<MemberSession | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('admin_users')
    .select('name, role, title, is_active')
    .eq('user_id', user.id)
    .maybeSingle();
  if (!data || data.is_active === false) return null;

  const role = data.role as MemberRole;
  return {
    userId: user.id,
    email: user.email ?? '',
    name: data.name,
    title: data.title ?? null,
    role,
    isAdmin: role === 'owner' || role === 'admin',
  };
});

/* ------------------------------------------------------------------ */
/* Student / parent portal accounts                                    */
/* ------------------------------------------------------------------ */

export interface PortalSession {
  userId: string;
  email: string;
  name: string;
  kind: 'student' | 'parent';
  /** Students this login may see (self for a child, children for a parent). */
  students: { id: string; name: string; relation: 'self' | 'parent' }[];
}

export const getPortalUser = cache(async (): Promise<PortalSession | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: acc } = await supabase.from('portal_accounts').select('name, kind, is_active').eq('user_id', user.id).maybeSingle();
  if (!acc || acc.is_active === false) return null;
  const { data: access } = await supabase
    .from('student_access')
    .select('relation, students(id, name)')
    .eq('user_id', user.id);
  const students = ((access ?? []) as unknown as { relation: 'self' | 'parent'; students: { id: string; name: string } | null }[])
    .filter((a) => a.students)
    .map((a) => ({ id: a.students!.id, name: a.students!.name, relation: a.relation }));
  return { userId: user.id, email: user.email ?? '', name: acc.name, kind: acc.kind as 'student' | 'parent', students };
});

/** Where a signed-in user without team access should go. */
async function redirectNonMember(): Promise<never> {
  if (await getPortalUser()) redirect('/portal');
  redirect('/admin/login?error=not-admin');
}

/** Owner/admin only. Staff → /team, students & parents → /portal, others → login. */
export async function requireAdmin(): Promise<MemberSession> {
  const member = await getMember();
  if (!member) return redirectNonMember();
  if (!member.isAdmin) redirect('/team');
  return member;
}

/** Any active team member (staff, admin or owner). */
export async function requireMember(): Promise<MemberSession> {
  const member = await getMember();
  if (!member) return redirectNonMember();
  return member;
}

/** Signed-in student or parent. Team members are sent to their own dashboards. */
export async function requirePortal(): Promise<PortalSession> {
  const portal = await getPortalUser();
  if (portal) return portal;
  const member = await getMember();
  if (member) redirect(member.isAdmin ? '/admin' : '/team');
  redirect('/login?error=no-access');
}

/** @deprecated use getMember */
export const getAdmin = getMember;
