import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { adminButton, Badge, EmptyState, formatDate, PageHeader, Table, td, th } from '@/components/admin/ui';
import { cn } from '@/components/ui';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Blog drafts' };

type Row = { id: string; title: string; slug: string; status: string; submitted_at: string | null; updated_at: string; published_at: string | null };

export default async function MyDraftsPage() {
  const member = await requireMember();
  const db = await createSessionClient();
  const { data } = await db
    .from('blog_posts')
    .select('id, title, slug, status, submitted_at, updated_at, published_at')
    .eq('author_id', member.userId)
    .order('updated_at', { ascending: false });
  const posts = (data ?? []) as Row[];

  return (
    <>
      <PageHeader
        title="Blog drafts"
        description="Write tournament stories and guides. Submit for review and an admin will publish them."
        actions={
          <Link href="/team/blog/new" className={adminButton('primary')}>
            <Plus className="h-4 w-4" /> New draft
          </Link>
        }
      />
      {posts.length === 0 ? (
        <EmptyState title="No drafts yet">Start one — your draft stays private until an admin publishes it.</EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <th className={th}>Title</th>
              <th className={th}>Status</th>
              <th className={th}>Last edited</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => {
              const published = p.status === 'published';
              return (
                <tr key={p.id} className="hover:bg-ice/60">
                  <td className={td}>
                    {published ? (
                      <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" className="font-semibold hover:underline">
                        {p.title}
                      </a>
                    ) : (
                      <Link href={`/team/blog/${p.id}`} className="font-semibold hover:underline">
                        {p.title}
                      </Link>
                    )}
                  </td>
                  <td className={td}>
                    {published ? (
                      <Badge tone="green">Published {formatDate(p.published_at)}</Badge>
                    ) : p.submitted_at ? (
                      <Badge tone="violet">In review</Badge>
                    ) : (
                      <Badge tone="amber">Draft</Badge>
                    )}
                  </td>
                  <td className={cn(td, 'whitespace-nowrap text-navy-900/70')}>{formatDate(p.updated_at, true)}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </>
  );
}
