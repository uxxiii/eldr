import { BookOpen } from 'lucide-react';
import type { Metadata } from 'next';
import { BlogIndex } from '@/components/blog/BlogIndex';
import { Container, PageHero } from '@/components/ui';
import { getPosts } from '@/lib/content';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Blog — Tournament Stories, MasterClass Recaps & Parent Guides',
  description:
    'Tournament dispatches, MasterClass recaps and practical guides for parents and young debaters from the eldr. coaching team.',
  alternates: { canonical: '/blog' },
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <BookOpen className="h-3.5 w-3.5" /> Blogs &amp; stories
          </>
        }
        title="Blogs and Stories"
        description="Tournament dispatches, MasterClass recaps, and practical guides for parents and young debaters."
      />
      <section className="py-16 sm:py-20">
        <Container>
          <BlogIndex posts={posts} />
        </Container>
      </section>
    </>
  );
}
