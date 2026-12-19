import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Card, PageHeader } from '@/components/admin/ui';
import { WorkLogForm } from '@/components/team/WorkLogForm';
import { deleteWorkLog } from '@/lib/actions/team';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Edit entry' };

export default async function EditLogPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const db = await createSessionClient();
  const [{ data: log }, batchesRes] = await Promise.all([
    db.from('work_logs').select('*').eq('id', id).eq('user_id', member.userId).maybeSingle(),
    member.isAdmin
      ? db.from('batches').select('id, name').neq('status', 'completed').order('name')
      : db.from('batches').select('id, name').eq('coach_id', member.userId).neq('status', 'completed').order('name'),
  ]);
  if (!log || log.status === 'approved') notFound();

  return (
    <>
      <PageHeader title="Edit entry" back={{ href: '/team/logs', label: 'Work log' }} />
      {log.status === 'rejected' && log.review_note && (
        <p className="mb-4 rounded-lg border border-red-700/20 bg-red-50 px-4 py-3 text-sm text-red-900">
          <strong>Sent back by {log.reviewed_by_name ?? 'an admin'}:</strong> {log.review_note}
        </p>
      )}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <WorkLogForm batches={(batchesRes.data ?? []) as { id: string; name: string }[]} log={{ ...log, hours: Number(log.hours) }} />
        </Card>
        {log.status === 'pending' && (
          <Card title="Delete" className="h-fit">
            <form action={deleteWorkLog}>
              <input type="hidden" name="id" value={log.id} />
              <SubmitButton variant="danger" confirm="Delete this entry?">
                Delete entry
              </SubmitButton>
            </form>
          </Card>
        )}
      </div>
    </>
  );
}
