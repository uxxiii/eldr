/**
 * Seeds Supabase with the site's current content (from src/data/eldrData.ts).
 * Safe to re-run: each table is only seeded if it is empty.
 *
 *   npm run db:seed            # needs .env.local with SUPABASE_SERVICE_ROLE_KEY
 *   npm run db:seed -- --dry   # just print what would be inserted
 */
import { createClient } from '@supabase/supabase-js';
import * as data from '../src/data/eldrData.ts';

const dry = process.argv.includes('--dry');
const order = <T,>(rows: T[]) => rows.map((r, i) => ({ ...r, sort_order: i }));

const SEED: Record<string, Record<string, unknown>[]> = {
  programmes: order(
    data.PROGRAMMES.map((p) => ({
      slug: p.id,
      tag: p.tag,
      title: p.title,
      audience: p.audience,
      description: p.description,
      highlights: p.highlights,
      format_badge: p.formatBadge,
    }))
  ),
  results: order(data.RESULTS.map((r) => ({ rank: r.rank, title: r.title, event: r.event }))),
  achievements: order(data.ACHIEVEMENT_STORIES.map((a) => ({ ...a }))),
  coaches: order(data.COACHES.map((c) => ({ ...c }))),
  testimonials: order(data.PARENT_VOICES.map((t) => ({ quote: t.quote, parent: t.parent, caption: t.location }))),
  faqs: order(data.FAQS.map((f) => ({ ...f }))),
  schedule_slots: order(data.SCHEDULE_SLOTS.map((s) => ({ track: s.track, slots: s.slots, cap: s.cap }))),
  impact_numbers: order(data.IMPACT_NUMBERS.map((n) => ({ ...n }))),
  blog_posts: data.BLOG_POSTS.map((p, i) => ({
    slug: p.id,
    title: p.title,
    excerpt: p.excerpt,
    category: p.category,
    cover_image: p.image,
    body: p.body.join('\n\n'),
    read_time: p.readTime,
    status: 'published',
    // Stagger so the original order is preserved (newest first).
    published_at: new Date(Date.now() - i * 86_400_000).toISOString(),
  })),
};

if (dry) {
  for (const [table, rows] of Object.entries(SEED)) console.log(`${table.padEnd(16)} ${rows.length} rows`);
  process.exit(0);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

for (const [table, rows] of Object.entries(SEED)) {
  const { count, error: countError } = await db.from(table).select('id', { count: 'exact', head: true });
  if (countError) {
    console.error(`✗ ${table}: ${countError.message} — did you run supabase/migrations/0001_init.sql?`);
    process.exit(1);
  }
  if ((count ?? 0) > 0) {
    console.log(`• ${table.padEnd(16)} already has ${count} rows — skipped`);
    continue;
  }
  const { error } = await db.from(table).insert(rows);
  if (error) {
    console.error(`✗ ${table}: ${error.message}`);
    process.exit(1);
  }
  console.log(`✓ ${table.padEnd(16)} inserted ${rows.length}`);
}
console.log('\nDone. Your public site now reads this content from Supabase.');
