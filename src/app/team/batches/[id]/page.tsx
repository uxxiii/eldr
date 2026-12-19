import { MessageCircle, Video } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ClassroomPanel } from '@/components/classroom/ClassroomPanel';
import { SeatMeter } from '@/components/admin/SeatMeter';
import { adminButton, Card, formatDate, PageHeader, waLink } from '@/components/admin/ui';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Batch' };

type Enrolment = {
  id: string;
  enrolled_on: string;
  students: { id: string; name: string; grade: string | null; school: string | null; parent_name: string | null; parent_phone: string | null } | null;
};

export default async function TeamBatchPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const db = await createSessionClient();
  const [{ data: batch }, { data: roster }] = await Promise.all([
    db.from('batches').select('*').eq('id', id).eq('coach_id', member.userId).maybeSingle(),
    db
      .from('enrolments')
      .select('id, enrolled_on, students(id, name, grade, school, parent_name, parent_phone)')
      .eq('batch_id', id)
      .eq('status', 'active')
      .order('enrolled_on'),
  ]);
  if (!batch) notFound();
  const enrolments = ((roster ?? []) as unknown as Enrolment[]).filter((e) => e.students);

  return (
    <>
      <PageHeader
        back={{ href: '/team/batches', label: 'My batches' }}
        title={batch.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-3">
            {batch.schedule && <span>{batch.schedule}</span>}
            <SeatMeter filled={enrolments.length} capacity={batch.capacity} />
          </span>
        }
        actions={
          batch.meeting_link && (
            <a href={batch.meeting_link} target="_blank" rel="noreferrer" className={adminButton('primary')}>
              <Video className="h-4 w-4" /> Join class
            </a>
          )
        }
      />
      <Card title={`Students (${enrolments.length})`}>
        {enrolments.length === 0 ? (
          <p className="text-sm text-navy-900/60">No students enrolled yet.</p>
        ) : (
          <ul className="divide-y divide-navy-900/8">
            {enrolments.map((e, i) => {
              const s = e.students!;
              const wa = waLink(s.parent_phone);
              return (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-right font-mono text-xs text-navy-900/50">{i + 1}</span>
                    <div>
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-xs text-navy-900/60">
                        {[s.grade, s.school].filter(Boolean).join(' · ')} · since {formatDate(e.enrolled_on)}
                      </p>
                    </div>
                  </div>
                  {wa && (
                    <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline">
                      <MessageCircle className="h-4 w-4" /> {s.parent_name ?? 'Parent'}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <div className="mt-6">
        <ClassroomPanel batchId={batch.id} roster={enrolments.map((e) => ({ id: e.students!.id, name: e.students!.name }))} />
      </div>
    </>
  );
}
