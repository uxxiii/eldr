import 'server-only';
import { cache } from 'react';
import * as staticData from '@/data/eldrData';
import { createPublicClient } from './supabase/public';

/* ------------------------------------------------------------------ */
/* Public content types (what the site components consume)            */
/* ------------------------------------------------------------------ */

export type Programme = staticData.Programme;
export interface ResultStat { rank: string; title: string; event: string }
export interface Achievement { tournament: string; badge: string; story: string; image: string }
export interface Coach { name: string; role: string; bio: string; photo?: string | null }
export interface Testimonial { quote: string; parent: string; location: string }
export interface Faq { question: string; answer: string }
export interface ScheduleSlot { track: string; slots: string[]; cap: string }
export interface ImpactNumber { value: string; label: string; sub: string }

export type PostCategory = 'Tournament Stories' | 'MasterClass' | 'Parent Guides';
export interface Post {
  slug: string;
  category: PostCategory;
  title: string;
  excerpt: string;
  body: string; // Markdown
  image: string;
  readTime: string;
  publishedAt: string | null;
}

/* ------------------------------------------------------------------ */
/* Helper: read a published, ordered collection or fall back to static */
/* ------------------------------------------------------------------ */

async function collection<Row, T>(table: string, map: (row: Row) => T, fallback: T[]): Promise<T[]> {
  const supabase = createPublicClient();
  if (!supabase) return fallback;
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true });
  if (error) {
    console.error(`[content] ${table}:`, error.message);
    return fallback;
  }
  return (data as Row[]).map(map);
}

const PLACEHOLDER_IMAGE = '/assets/photos/auditorium.jpg';

/**
 * next/image only accepts local paths or hosts listed in next.config (Supabase Storage).
 * Anything else pasted in the admin would crash the page, so fall back to null.
 */
function safeImage(src: string | null | undefined): string | null {
  if (!src) return null;
  if (src.startsWith('/')) return src;
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabase && src.startsWith(`${supabase}/storage/v1/object/public/`)) return src;
  return null;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export const getProgrammes = cache(() =>
  collection<any, Programme>(
    'programmes',
    (r) => ({
      id: r.slug,
      tag: r.tag,
      title: r.title,
      audience: r.audience,
      description: r.description,
      highlights: r.highlights ?? [],
      formatBadge: r.format_badge ?? '',
    }),
    staticData.PROGRAMMES
  )
);

export const getResults = cache(() =>
  collection<any, ResultStat>('results', (r) => ({ rank: r.rank, title: r.title, event: r.event }), staticData.RESULTS)
);

export const getAchievements = cache(() =>
  collection<any, Achievement>(
    'achievements',
    (r) => ({ tournament: r.tournament, badge: r.badge, story: r.story, image: safeImage(r.image) ?? PLACEHOLDER_IMAGE }),
    staticData.ACHIEVEMENT_STORIES
  )
);

export const getCoaches = cache(() =>
  collection<any, Coach>('coaches', (r) => ({ name: r.name, role: r.role, bio: r.bio, photo: safeImage(r.photo) }), staticData.COACHES)
);

export const getTestimonials = cache(() =>
  collection<any, Testimonial>(
    'testimonials',
    (r) => ({ quote: r.quote, parent: r.parent, location: r.caption ?? '' }),
    staticData.PARENT_VOICES
  )
);

export const getFaqs = cache(() =>
  collection<any, Faq>('faqs', (r) => ({ question: r.question, answer: r.answer }), staticData.FAQS)
);

export const getScheduleSlots = cache(() =>
  collection<any, ScheduleSlot>(
    'schedule_slots',
    (r) => ({ track: r.track, slots: r.slots ?? [], cap: r.cap ?? '' }),
    staticData.SCHEDULE_SLOTS
  )
);

export const getImpactNumbers = cache(() =>
  collection<any, ImpactNumber>(
    'impact_numbers',
    (r) => ({ value: r.value, label: r.label, sub: r.sub ?? '' }),
    staticData.IMPACT_NUMBERS
  )
);

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

const STATIC_POSTS: Post[] = staticData.BLOG_POSTS.map((p) => ({
  slug: p.id,
  category: p.category,
  title: p.title,
  excerpt: p.excerpt,
  body: p.body.join('\n\n'),
  image: p.image,
  readTime: p.readTime,
  publishedAt: null,
}));

function mapPost(r: any): Post {
  return {
    slug: r.slug,
    category: r.category,
    title: r.title,
    excerpt: r.excerpt,
    body: r.body,
    image: safeImage(r.cover_image) ?? PLACEHOLDER_IMAGE,
    readTime: r.read_time || estimateReadTime(r.body),
    publishedAt: r.published_at,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export function estimateReadTime(markdown: string) {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

export const getPosts = cache(async (): Promise<Post[]> => {
  const supabase = createPublicClient();
  if (!supabase) return STATIC_POSTS;
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false, nullsFirst: false });
  if (error) {
    console.error('[content] blog_posts:', error.message);
    return STATIC_POSTS;
  }
  return data.map(mapPost);
});

export const getPost = cache(async (slug: string) => (await getPosts()).find((p) => p.slug === slug) ?? null);
