import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PostEditor } from '@/components/admin/PostEditor';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Card, PageHeader } from '@/components/admin/ui';
import { deleteDraft } from '@/lib/actions/team';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Edit draft' };

const MESSAGES: Record<string, string> = {
  submit: 'Submitted for review — an admin will publish it.',
  draft: 'Draft saved.',
};

export default async function EditDraftPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const member = await requireMember();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const db = await createSessionClient();
  const { data: post } = await db.from('blog_posts').select('*').eq('id', id).eq('author_id', member.userId).maybeSingle();
  if (!post || post.status !== 'draft') notFound();

  return (
    <>
      <PageHeader title={post.title} back={{ href: '/team/blog', label: 'Blog drafts' }} />
      {sp.saved && MESSAGES[sp.saved] && (
        <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {MESSAGES[sp.saved]}
        </p>
      )}
      <PostEditor key={post.updated_at} post={post} mode="staff" />
      <Card title="Delete draft" className="mt-6 max-w-md">
        <form action={deleteDraft}>
          <input type="hidden" name="id" value={post.id} />
          <SubmitButton variant="danger" confirm={`Delete “${post.title}”?`}>
            Delete draft
          </SubmitButton>
        </form>
      </Card>
    </>
  );
}
