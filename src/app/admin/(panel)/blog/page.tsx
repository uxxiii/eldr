import { ExternalLink, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { adminButton, Badge, EmptyState, formatDate, PageHeader, Table, td, th } from '@/components/admin/ui';
import { cn } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Blog' };

type Row = {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: string;
  published_at: string | null;
  updated_at: string;
  author_name: string | null;
  submitted_at: string | null;
};

export default async function AdminBlogPage() {
  await requireAdmin();
  const db = await createSessionClient();
  const { data, error } = await db
    .from('blog_posts')
    .select('id, title, slug, category, status, published_at, updated_at, author_name, submitted_at')
    .order('updated_at', { ascending: false });
  if (error) throw new Error(error.message);
  const posts = (data ?? []) as Row[];

  return (
    <>
      <PageHeader
        title="Blog"
        description="Tournament stories, MasterClass recaps and parent guides."
        actions={
          <Link href="/admin/blog/new" className={adminButton('primary')}>
            <Plus className="h-4 w-4" /> New post
          </Link>
        }
      />
      {posts.length === 0 ? (
        <EmptyState title="No posts yet">Write your first story — it goes live on /blog when you publish.</EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <th className={th}>Title</th>
              <th className={th}>Category</th>
              <th className={th}>Status</th>
              <th className={th}>Published</th>
              <th className={th}>Last edited</th>
              <th className={th}>
                <span className="sr-only">View</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => (
              <tr key={p.id} className="hover:bg-ice/60">
                <td className={td}>
                  <Link href={`/admin/blog/${p.id}`} className="font-semibold hover:underline">
                    {p.title}
                  </Link>
                  <p className="font-mono text-xs text-navy-900/55">
                    /blog/{p.slug}
                    {p.author_name ? <span className="font-sans"> · by {p.author_name}</span> : null}
                  </p>
                </td>
                <td className={cn(td, 'text-navy-900/80')}>{p.category}</td>
                <td className={td}>
                  {p.status === 'published' ? (
                    <Badge tone="green">Published</Badge>
                  ) : p.submitted_at ? (
                    <Badge tone="violet">Needs review</Badge>
                  ) : (
                    <Badge tone="amber">Draft</Badge>
                  )}
                </td>
                <td className={cn(td, 'whitespace-nowrap text-navy-900/70')}>{formatDate(p.published_at)}</td>
                <td className={cn(td, 'whitespace-nowrap text-navy-900/70')}>{formatDate(p.updated_at, true)}</td>
                <td className={td}>
                  {p.status === 'published' && (
                    <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" className="text-navy-900/60 hover:text-ink" aria-label={`View ${p.title}`}>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
