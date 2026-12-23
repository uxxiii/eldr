import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/AdminShell';
import { getSessionUserId, requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: { default: 'Team', template: '%s · eldr. team' },
  robots: { index: false, follow: false },
};
export const dynamic = 'force-dynamic';

export default async function TeamLayout({ children }: { children: React.ReactNode }) {
  const [db, uid] = await Promise.all([createSessionClient(), getSessionUserId()]);
  const me = uid ?? '00000000-0000-0000-0000-000000000000';
  const [member, tasks, leads] = await Promise.all([
    requireMember(),
    db.from('tasks').select('id', { count: 'exact', head: true }).eq('assigned_to', me).neq('status', 'done'),
    db.from('leads').select('id', { count: 'exact', head: true }).eq('assigned_to', me).in('status', ['new', 'contacted', 'demo_scheduled']),
  ]);

  return (
    <div className="min-h-screen bg-mist text-ink">
      <AdminShell
        variant="team"
        member={{ name: member.name, email: member.email, role: member.title ?? member.role, isAdmin: member.isAdmin }}
        badges={{ tasks: tasks.count ?? 0, leads: leads.count ?? 0 }}
      >
        {children}
      </AdminShell>
    </div>
  );
}
