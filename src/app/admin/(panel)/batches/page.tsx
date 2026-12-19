import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SeatMeter } from '@/components/admin/SeatMeter';
import { adminButton, Badge, EmptyState, PageHeader, Table, td, th } from '@/components/admin/ui';
import { cn } from '@/components/ui';
import { BATCH_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Batches' };

type Row = {
  id: string;
  name: string;
  programme: string | null;
  schedule: string | null;
  coach: string | null;
  capacity: number;
  status: string;
  enrolments: { status: string }[];
};

export default async function BatchesPage() {
  await requireAdmin();
  const db = await createSessionClient();
  const { data, error } = await db
    .from('batches')
    .select('id, name, programme, schedule, coach, capacity, status, enrolments(status)')
    .order('status')
    .order('name');
  if (error) throw new Error(error.message);
  const batches = (data ?? []) as Row[];

  return (
    <>
      <PageHeader
        title="Batches"
        description="Live cohorts, who teaches them, and how many seats are left."
        actions={
          <Link href="/admin/batches/new" className={adminButton('primary')}>
            <Plus className="h-4 w-4" /> New batch
          </Link>
        }
      />
      {batches.length === 0 ? (
        <EmptyState title="No batches yet">Create your first batch, then enrol students into it.</EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <th className={th}>Batch</th>
              <th className={th}>Schedule</th>
              <th className={th}>Coach</th>
              <th className={th}>Seats</th>
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {batches.map((b) => {
              const meta = statusMeta(BATCH_STATUSES, b.status);
              return (
                <tr key={b.id} className="hover:bg-ice/60">
                  <td className={td}>
                    <Link href={`/admin/batches/${b.id}`} className="font-semibold hover:underline">
                      {b.name}
                    </Link>
                    {b.programme && <p className="text-xs text-navy-900/60">{b.programme}</p>}
                  </td>
                  <td className={cn(td, 'text-navy-900/80')}>{b.schedule ?? '—'}</td>
                  <td className={cn(td, 'text-navy-900/80')}>{b.coach ?? '—'}</td>
                  <td className={td}>
                    <SeatMeter filled={b.enrolments.filter((e) => e.status === 'active').length} capacity={b.capacity} />
                  </td>
                  <td className={td}>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </>
  );
}
