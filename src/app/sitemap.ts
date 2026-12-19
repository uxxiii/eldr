import type { MetadataRoute } from 'next';
import { getPosts } from '@/lib/content';
import { NAV_LINKS, SITE } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = NAV_LINKS.map((l) => ({
    url: `${SITE.url}${l.href === '/' ? '' : l.href}`,
    changeFrequency: 'monthly' as const,
    priority: l.href === '/' ? 1 : 0.8,
  }));
  const posts = (await getPosts()).map((p) => ({
    url: `${SITE.url}/blog/${p.slug}`,
    ...(p.publishedAt ? { lastModified: p.publishedAt } : {}),
    changeFrequency: 'yearly' as const,
    priority: 0.6,
  }));
  return [...pages, ...posts];
}
