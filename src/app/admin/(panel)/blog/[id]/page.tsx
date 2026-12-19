import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PostEditor } from '@/components/admin/PostEditor';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { adminButton, Card, PageHeader } from '@/components/admin/ui';
import { deletePost } from '@/lib/actions/admin/blog';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Edit post' };

const MESSAGES: Record<string, string> = {
  publish: 'Published — it’s live on the website.',
  draft: 'Saved as draft. Not visible on the website.',
  save: 'Changes saved and live.',
};

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const db = await createSessionClient();
  const { data: post } = await db.from('blog_posts').select('*').eq('id', id).maybeSingle();
  if (!post) notFound();

  return (
    <>
      <PageHeader
        title={post.title}
        back={{ href: '/admin/blog', label: 'Blog' }}
        actions={
          post.status === 'published' && (
            <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className={adminButton('secondary')}>
              <ExternalLink className="h-4 w-4" /> View live
            </a>
          )
        }
      />
      {sp.saved && MESSAGES[sp.saved] && (
        <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {MESSAGES[sp.saved]}
        </p>
      )}
      {/* key forces fresh client state after each save */}
      <PostEditor key={post.updated_at} post={post} />

      <Card title="Danger zone" className="mt-6 max-w-md">
        <form action={deletePost}>
          <input type="hidden" name="id" value={post.id} />
          <p className="text-sm text-navy-900/75">Permanently delete this post.</p>
          <SubmitButton variant="danger" className="mt-3" confirm={`Delete “${post.title}”?`}>
            Delete post
          </SubmitButton>
        </form>
      </Card>
    </>
  );
}
