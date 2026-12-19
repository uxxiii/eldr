import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/AdminShell';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: { default: 'Team', template: '%s · eldr. team' },
  robots: { index: false, follow: false },
};
export const dynamic = 'force-dynamic';

export default async function TeamLayout({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  const db = await createSessionClient();
  const [tasks, leads] = await Promise.all([
    db.from('tasks').select('id', { count: 'exact', head: true }).eq('assigned_to', member.userId).neq('status', 'done'),
    db.from('leads').select('id', { count: 'exact', head: true }).eq('assigned_to', member.userId).in('status', ['new', 'contacted', 'demo_scheduled']),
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
