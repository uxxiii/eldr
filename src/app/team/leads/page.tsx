import { MessageCircle } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, EmptyState, formatDate, PageHeader, Table, td, th, waLink } from '@/components/admin/ui';
import { cn } from '@/components/ui';
import { LEAD_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'My leads' };

type Lead = { id: string; student_name: string; grade: string | null; programme: string | null; parent_phone: string; status: string; demo_at: string | null };

export default async function MyLeadsPage() {
  const member = await requireMember();
  const db = await createSessionClient();
  const { data } = await db
    .from('leads')
    .select('id, student_name, grade, programme, parent_phone, status, demo_at')
    .eq('assigned_to', member.userId)
    .order('demo_at', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false });
  const leads = (data ?? []) as Lead[];

  return (
    <>
      <PageHeader title="My leads" description="Parents assigned to you — contact them, run the demo, and keep the status up to date." />
      {leads.length === 0 ? (
        <EmptyState title="No leads assigned to you" />
      ) : (
        <Table>
          <thead>
            <tr>
              <th className={th}>Student</th>
              <th className={th}>Programme</th>
              <th className={th}>Parent</th>
              <th className={th}>Status</th>
              <th className={th}>Demo</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => {
              const meta = statusMeta(LEAD_STATUSES, l.status);
              const wa = waLink(l.parent_phone);
              return (
                <tr key={l.id} className="hover:bg-ice/60">
                  <td className={td}>
                    <Link href={`/team/leads/${l.id}`} className="font-semibold hover:underline">
                      {l.student_name}
                    </Link>
                    {l.grade && <p className="text-xs text-navy-900/60">{l.grade}</p>}
                  </td>
                  <td className={cn(td, 'text-navy-900/80')}>{l.programme ?? '—'}</td>
                  <td className={cn(td, 'whitespace-nowrap')}>
                    {wa ? (
                      <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:underline">
                        <MessageCircle className="h-3.5 w-3.5 text-emerald-700" /> {l.parent_phone}
                      </a>
                    ) : (
                      l.parent_phone
                    )}
                  </td>
                  <td className={td}>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </td>
                  <td className={cn(td, 'whitespace-nowrap text-navy-900/70')}>{l.demo_at ? formatDate(l.demo_at, true) : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </>
  );
}
