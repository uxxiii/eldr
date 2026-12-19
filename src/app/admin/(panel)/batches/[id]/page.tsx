import { Video } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BatchForm } from '@/components/admin/BatchForm';
import { ClassroomPanel } from '@/components/classroom/ClassroomPanel';
import { SeatMeter } from '@/components/admin/SeatMeter';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { adminButton, Badge, Card, formatDate, PageHeader, waLink } from '@/components/admin/ui';
import { deleteBatch } from '@/lib/actions/admin/batches';
import { BATCH_STATUSES, STUDENT_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { getProgrammes } from '@/lib/content';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Batch' };

type Enrolment = {
  id: string;
  enrolled_on: string;
  students: { id: string; name: string; grade: string | null; parent_phone: string | null; status: string } | null;
};

export default async function BatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const db = await createSessionClient();
  const [{ data: batch }, { data: roster }, programmes, { data: members }] = await Promise.all([
    db.from('batches').select('*').eq('id', id).maybeSingle(),
    db
      .from('enrolments')
      .select('id, enrolled_on, students(id, name, grade, parent_phone, status)')
      .eq('batch_id', id)
      .eq('status', 'active')
      .order('enrolled_on'),
    getProgrammes(),
    db.from('admin_users').select('user_id, name').eq('is_active', true).order('name'),
  ]);
  if (!batch) notFound();
  const enrolments = (roster ?? []) as unknown as Enrolment[];
  const meta = statusMeta(BATCH_STATUSES, batch.status);

  return (
    <>
      <PageHeader
        back={{ href: '/admin/batches', label: 'Batches' }}
        title={batch.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-3">
            <Badge tone={meta.tone}>{meta.label}</Badge>
            {batch.schedule && <span>{batch.schedule}</span>}
            <SeatMeter filled={enrolments.length} capacity={batch.capacity} />
          </span>
        }
        actions={
          batch.meeting_link && (
            <a href={batch.meeting_link} target="_blank" rel="noreferrer" className={adminButton('secondary')}>
              <Video className="h-4 w-4" /> Join class
            </a>
          )
        }
      />
      {sp.saved && (
        <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          Changes saved.
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title={`Roster (${enrolments.length})`} className="xl:col-span-2">
          {enrolments.length === 0 ? (
            <p className="text-sm text-navy-900/60">No students yet. Enrol students from their profile page.</p>
          ) : (
            <ul className="divide-y divide-navy-900/8">
              {enrolments.map((e, i) => {
                if (!e.students) return null;
                const s = e.students;
                const sMeta = statusMeta(STUDENT_STATUSES, s.status);
                const wa = waLink(s.parent_phone);
                return (
                  <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-3">
                      <span className="w-5 text-right font-mono text-xs text-navy-900/50">{i + 1}</span>
                      <div>
                        <Link href={`/admin/students/${s.id}`} className="font-semibold hover:underline">
                          {s.name}
                        </Link>
                        <p className="text-xs text-navy-900/60">
                          {s.grade ?? ''} · joined batch {formatDate(e.enrolled_on)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {s.status !== 'active' && <Badge tone={sMeta.tone}>{sMeta.label}</Badge>}
                      {wa && (
                        <a href={wa} target="_blank" rel="noreferrer" className="text-sm font-semibold text-emerald-800 hover:underline">
                          WhatsApp parent
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Batch details">
            <BatchForm batch={batch} programmes={programmes.map((p) => p.title)} members={(members ?? []) as { user_id: string; name: string }[]} />
          </Card>
          <Card title="Danger zone">
            <form action={deleteBatch}>
              <input type="hidden" name="id" value={batch.id} />
              <p className="text-sm text-navy-900/75">Deleting removes all enrolments in this batch. Prefer status “Completed”.</p>
              <SubmitButton variant="danger" className="mt-3" confirm={`Delete ${batch.name}?`}>
                Delete batch
              </SubmitButton>
            </form>
          </Card>
        </div>
      </div>

      <div className="mt-6">
        <ClassroomPanel batchId={batch.id} roster={enrolments.filter((e) => e.students).map((e) => ({ id: e.students!.id, name: e.students!.name }))} />
      </div>
    </>
  );
}
