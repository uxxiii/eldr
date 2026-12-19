'use client';

import { Eye, PencilLine } from 'lucide-react';
import { useState } from 'react';
import { savePost } from '@/lib/actions/admin/blog';
import { saveDraft } from '@/lib/actions/team';
import { Markdown } from '../Markdown';
import { cn } from '../ui';
import { ImageUpload } from './ImageUpload';
import { SubmitButton } from './SubmitButton';
import { Card, Field, inputClass } from './ui';

export interface PostValues {
  id?: string;
  title?: string;
  slug?: string;
  excerpt?: string;
  category?: string;
  cover_image?: string | null;
  body?: string;
  read_time?: string | null;
  status?: string;
  submitted_at?: string | null;
}

const CATEGORIES = ['Tournament Stories', 'MasterClass', 'Parent Guides'];

const slugify = (v: string) =>
  v
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

/**
 * mode="admin": publish / unpublish.
 * mode="staff": drafts only — "Save draft" or "Submit for review"; an admin publishes.
 */
export function PostEditor({ post = {}, mode = 'admin' }: { post?: PostValues; mode?: 'admin' | 'staff' }) {
  const [title, setTitle] = useState(post.title ?? '');
  const [slug, setSlug] = useState(post.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(post.slug));
  const [body, setBody] = useState(post.body ?? '');
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const published = post.status === 'published';
  const words = body.trim().split(/\s+/).filter(Boolean).length;

  return (
    <form action={mode === 'staff' ? saveDraft : savePost} className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      {post.id && <input type="hidden" name="id" value={post.id} />}

      <div className="space-y-6 xl:col-span-2">
        <Card>
          <div className="space-y-4">
            <Field label="Title" htmlFor="title">
              <input
                id="title"
                name="title"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
                className={cn(inputClass, 'text-lg font-semibold')}
              />
            </Field>
            <Field label="Excerpt" htmlFor="excerpt" hint="1–2 sentences. Shown on the blog list and in Google results.">
              <textarea id="excerpt" name="excerpt" rows={2} maxLength={400} defaultValue={post.excerpt} className={inputClass} />
            </Field>
          </div>
        </Card>

        <Card
          title="Story"
          action={
            <div className="flex rounded-lg border border-navy-900/15 p-0.5" role="tablist">
              {(['write', 'preview'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-sm font-semibold capitalize',
                    tab === t ? 'bg-navy-900 text-white' : 'text-navy-900/70'
                  )}
                >
                  {t === 'write' ? <PencilLine className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {t}
                </button>
              ))}
            </div>
          }
        >
          {/* Keep the textarea mounted so its value always submits */}
          <div className={tab === 'write' ? '' : 'hidden'}>
            <label htmlFor="body" className="sr-only">
              Story body
            </label>
            <textarea
              id="body"
              name="body"
              rows={22}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className={cn(inputClass, 'mt-0 font-mono text-sm leading-relaxed')}
              placeholder={'Write in Markdown:\n\n## A heading\n\nA paragraph with **bold** and a [link](https://eldr.co.in).\n\n- A list item'}
            />
            <p className="mt-2 text-xs text-navy-900/60">
              Markdown: <code>## Heading</code>, <code>**bold**</code>, <code>*italic*</code>, <code>[link](url)</code>,{' '}
              <code>- list</code>, <code>&gt; quote</code>. {words} words · ~{Math.max(1, Math.round(words / 200))} min read
            </p>
          </div>
          {tab === 'preview' && (
            <div className="min-h-64 rounded-lg bg-ice p-6">
              {body.trim() ? <Markdown>{body}</Markdown> : <p className="text-sm text-navy-900/50">Nothing to preview yet.</p>}
            </div>
          )}
        </Card>
      </div>

      <div className="space-y-6">
        <Card title={mode === 'staff' ? 'Save' : 'Publish'}>
          <p className="text-sm text-navy-900/75">
            Status:{' '}
            <strong className={published ? 'text-emerald-800' : 'text-amber-800'}>
              {published ? 'Published' : post.submitted_at ? 'Draft · submitted for review' : 'Draft'}
            </strong>
          </p>
          <div className="mt-4 flex flex-col gap-2">
            {mode === 'staff' ? (
              <>
                <SubmitButton name="intent" value="submit">
                  {post.submitted_at ? 'Save & resubmit for review' : 'Submit for review'}
                </SubmitButton>
                <SubmitButton name="intent" value="draft" variant="secondary">
                  Save draft
                </SubmitButton>
                <p className="text-xs text-navy-900/60">An admin reviews and publishes it to the website.</p>
              </>
            ) : published ? (
              <>
                <SubmitButton name="intent" value="save">
                  Update post
                </SubmitButton>
                <SubmitButton name="intent" value="draft" variant="secondary">
                  Unpublish (back to draft)
                </SubmitButton>
              </>
            ) : (
              <>
                <SubmitButton name="intent" value="publish">
                  Publish
                </SubmitButton>
                <SubmitButton name="intent" value="draft" variant="secondary">
                  Save draft
                </SubmitButton>
              </>
            )}
          </div>
        </Card>

        <Card title="Settings">
          <div className="space-y-4">
            <Field label="URL" htmlFor="slug" hint={`eldr.co.in/blog/${slug || '…'}`}>
              <input
                id="slug"
                name="slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  // Loose while typing (keeps a trailing dash); the server finalises it.
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-{2,}/g, '-'));
                }}
                className={cn(inputClass, 'font-mono')}
              />
            </Field>
            <Field label="Category" htmlFor="category">
              <select id="category" name="category" defaultValue={post.category ?? CATEGORIES[0]} className={inputClass}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Read time" htmlFor="read_time" hint="Leave blank to calculate automatically.">
              <input id="read_time" name="read_time" defaultValue={post.read_time ?? ''} placeholder="e.g. 3 min read" className={inputClass} />
            </Field>
            <div>
              <p className="text-sm font-semibold">Cover image</p>
              <ImageUpload name="cover_image" defaultValue={post.cover_image} folder="blog" />
            </div>
          </div>
        </Card>
      </div>
    </form>
  );
}
