import type { Metadata } from 'next';
import { BatchForm } from '@/components/admin/BatchForm';
import { Card, PageHeader } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { getProgrammes } from '@/lib/content';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'New batch' };

export default async function NewBatchPage() {
  await requireAdmin();
  const db = await createSessionClient();
  const [programmeList, { data: members }] = await Promise.all([
    getProgrammes(),
    db.from('admin_users').select('user_id, name').eq('is_active', true).order('name'),
  ]);
  const programmes = programmeList.map((p) => p.title);
  return (
    <>
      <PageHeader title="New batch" back={{ href: '/admin/batches', label: 'Batches' }} />
      <Card className="max-w-3xl">
        <BatchForm programmes={programmes} members={(members ?? []) as { user_id: string; name: string }[]} />
      </Card>
    </>
  );
}
