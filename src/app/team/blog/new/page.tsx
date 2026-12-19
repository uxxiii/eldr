import type { Metadata } from 'next';
import { PostEditor } from '@/components/admin/PostEditor';
import { PageHeader } from '@/components/admin/ui';
import { requireMember } from '@/lib/auth';

export const metadata: Metadata = { title: 'New draft' };

export default async function NewDraftPage() {
  await requireMember();
  return (
    <>
      <PageHeader title="New draft" back={{ href: '/team/blog', label: 'Blog drafts' }} />
      <PostEditor mode="staff" />
    </>
  );
}
