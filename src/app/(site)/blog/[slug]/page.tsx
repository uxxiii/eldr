import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DemoButton } from '@/components/demo/DemoButton';
import { Markdown } from '@/components/Markdown';
import { Container, Eyebrow, JsonLd } from '@/components/ui';
import { getPost, getPosts } from '@/lib/content';
import { SITE } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

// New posts published from the admin are rendered on first visit, then cached.
export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      images: [post.image],
      ...(post.publishedAt ? { publishedTime: post.publishedAt } : {}),
    },
  };
}

const absolute = (src: string) => (src.startsWith('http') ? src : `${SITE.url}${src}`);

export default async function BlogPostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  const related = (await getPosts()).filter((p) => p.slug !== post.slug).slice(0, 2);
  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: absolute(post.image),
    articleSection: post.category,
    url: `${SITE.url}/blog/${post.slug}`,
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    publisher: { '@type': 'Organization', name: SITE.legalName, logo: `${SITE.url}/assets/logo-full.png` },
  };

  return (
    <>
      <JsonLd data={articleLd} />
      <article>
        <header className="page-hero-wrap">
          <div className="page-hero">
            <div className="mx-auto max-w-3xl">
              <Link href="/blog" className="flex w-fit items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
                <ArrowLeft className="h-4 w-4" /> All stories
              </Link>
              <p className="hero__badge" style={{ marginTop: 24, textTransform: 'uppercase' }}>
                {post.category} · {post.readTime}
                {post.publishedAt &&
                  ` · ${new Date(post.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`}
              </p>
              <h1 className="page-hero__title balance">{post.title}</h1>
              <p className="page-hero__lead">{post.excerpt}</p>
            </div>
          </div>
        </header>

        <div className="pt-10 pb-16 sm:pb-24">
          <Container width="prose">
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-navy-900/15 bg-ink shadow-xl">
              <Image src={post.image} alt="" fill priority sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
            </div>
            <div className="mt-10">
              <Markdown>{post.body}</Markdown>
            </div>

            <aside className="mt-12 flex flex-col justify-between gap-4 rounded-2xl bg-navy-900 p-6 text-white sm:flex-row sm:items-center">
              <div>
                <p className="font-display text-xl font-bold">Want your child to debate like this?</p>
                <p className="mt-1 text-sm text-white/75">Book a free live demo class — no pressure.</p>
              </div>
              <DemoButton variant="solid-light" className="shrink-0">
                Book a free demo <ArrowRight className="h-4 w-4" />
              </DemoButton>
            </aside>

            {related.length > 0 && (
              <nav className="mt-14" aria-label="More stories">
                <Eyebrow>More stories</Eyebrow>
                <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {related.map((r) => (
                    <li key={r.slug}>
                      <Link
                        href={`/blog/${r.slug}`}
                        className="block h-full rounded-2xl border border-navy-900/10 bg-white p-5 text-ink transition-all hover:-translate-y-0.5 hover:border-blue/40 hover:text-ink"
                      >
                        <p className="font-mono text-[11px] tracking-wider text-navy-900/65 uppercase">{r.category}</p>
                        <p className="mt-1.5 font-display text-lg font-bold">{r.title}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </Container>
        </div>
      </article>
    </>
  );
}
