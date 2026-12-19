import { Video } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SeatMeter } from '@/components/admin/SeatMeter';
import { Badge, EmptyState, PageHeader } from '@/components/admin/ui';
import { BATCH_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'My batches' };

type Batch = {
  id: string;
  name: string;
  programme: string | null;
  schedule: string | null;
  meeting_link: string | null;
  capacity: number;
  status: string;
  enrolments: { status: string }[];
};

export default async function MyBatchesPage() {
  const member = await requireMember();
  const db = await createSessionClient();
  const { data } = await db
    .from('batches')
    .select('id, name, programme, schedule, meeting_link, capacity, status, enrolments(status)')
    .eq('coach_id', member.userId)
    .order('status')
    .order('name');
  const batches = (data ?? []) as Batch[];

  return (
    <>
      <PageHeader title="My batches" description="Batches where you’re the coach." />
      {batches.length === 0 ? (
        <EmptyState title="No batches yet">An admin sets you as the coach on a batch from the Batches page.</EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {batches.map((b) => {
            const meta = statusMeta(BATCH_STATUSES, b.status);
            return (
              <div key={b.id} className="flex flex-col justify-between rounded-xl border border-navy-900/12 bg-white p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/team/batches/${b.id}`} className="font-bold hover:underline">
                      {b.name}
                    </Link>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-navy-900/70">{[b.programme, b.schedule].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <SeatMeter filled={b.enrolments.filter((e) => e.status === 'active').length} capacity={b.capacity} />
                  {b.meeting_link && (
                    <a href={b.meeting_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
                      <Video className="h-4 w-4" /> Join class
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
