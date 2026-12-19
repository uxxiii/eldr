'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { adminDb, check, oneOf, optional, required, revalidateSite, text } from './helpers';

const CATEGORIES = ['Tournament Stories', 'MasterClass', 'Parent Guides'] as const;

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function savePost(fd: FormData) {
  const { db, admin } = await adminDb();
  const id = text(fd, 'id');
  const title = required(fd, 'title', 'Title', 200);
  const slug = slugify(text(fd, 'slug') || title);
  if (!slug) throw new Error('Slug must contain letters or numbers.');

  const intent = text(fd, 'intent'); // 'publish' | 'draft' | 'save'
  const { data: existing } = id
    ? await db.from('blog_posts').select('status, published_at, slug').eq('id', id).single()
    : { data: null };

  let status = existing?.status ?? 'draft';
  if (intent === 'publish') status = 'published';
  if (intent === 'draft') status = 'draft';

  const fields = {
    title,
    slug,
    excerpt: text(fd, 'excerpt', 400),
    category: oneOf(text(fd, 'category'), CATEGORIES, 'Tournament Stories'),
    cover_image: optional(fd, 'cover_image', 500),
    body: text(fd, 'body', 100000),
    read_time: optional(fd, 'read_time', 30),
    status,
    published_at:
      status === 'published' ? (existing?.published_at ?? new Date().toISOString()) : (existing?.published_at ?? null),
  };

  const res = id
    ? await db.from('blog_posts').update(fields).eq('id', id).select('id').single()
    : await db
        .from('blog_posts')
        .insert({ ...fields, author_id: admin.userId, author_name: admin.name })
        .select('id')
        .single();
  if (res.error?.code === '23505') throw new Error(`Another post already uses the URL “/blog/${slug}”.`);
  check(res, 'save post');

  revalidateSite();
  if (existing?.slug && existing.slug !== slug) revalidatePath(`/blog/${existing.slug}`);
  redirect(`/admin/blog/${res.data!.id}?saved=${intent || 'save'}`);
}

export async function deletePost(fd: FormData) {
  const { db } = await adminDb();
  check(await db.from('blog_posts').delete().eq('id', required(fd, 'id', 'Post')), 'delete post');
  revalidateSite();
  redirect('/admin/blog');
}
