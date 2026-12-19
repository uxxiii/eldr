import type { Metadata } from 'next';
import { PostEditor } from '@/components/admin/PostEditor';
import { PageHeader } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'New post' };

export default async function NewPostPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="New post" back={{ href: '/admin/blog', label: 'Blog' }} />
      <PostEditor />
    </>
  );
}
