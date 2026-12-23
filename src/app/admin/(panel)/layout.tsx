import { AdminShell } from '@/components/admin/AdminShell';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const db = await createSessionClient();
  // The access check and the sidebar counts run together (RLS returns nothing to non-admins anyway).
  const [admin, leads, logs, review] = await Promise.all([
    requireAdmin(),
    db.from('leads').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    db.from('work_logs').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    db.from('blog_posts').select('id', { count: 'exact', head: true }).eq('status', 'draft').not('submitted_at', 'is', null),
  ]);

  return (
    <AdminShell
      variant="admin"
      member={{ name: admin.name, email: admin.email, role: admin.role, isAdmin: true }}
      badges={{ leads: leads.count ?? 0, worklogs: logs.count ?? 0, blog: review.count ?? 0 }}
    >
      {children}
    </AdminShell>
  );
}
