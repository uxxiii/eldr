import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/AdminShell';
import { requirePortal } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: { default: 'Student portal', template: '%s · eldr. portal' },
  robots: { index: false, follow: false },
};
export const dynamic = 'force-dynamic';

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const me = await requirePortal();
  let due = 0;
  if (me.kind === 'parent') {
    const db = await createSessionClient();
    const { count } = await db.from('invoices').select('id', { count: 'exact', head: true }).eq('status', 'due');
    due = count ?? 0;
  }
  return (
    <div className="min-h-screen bg-mist text-ink">
      <AdminShell
        variant="portal"
        member={{ name: me.name, email: me.email, role: me.kind === 'parent' ? 'parent' : 'student', isAdmin: false }}
        badges={{ fees: due }}
        hide={me.kind === 'student' ? ['/portal/fees'] : []}
      >
        {children}
      </AdminShell>
    </div>
  );
}
