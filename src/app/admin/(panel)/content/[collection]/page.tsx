import { ArrowDown, ArrowUp, ExternalLink, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { adminButton, Badge, EmptyState, PageHeader } from '@/components/admin/ui';
import { moveContentItem } from '@/lib/actions/admin/content';
import { requireAdmin } from '@/lib/auth';
import { getCollection } from '@/lib/collections';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Site content' };

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [{ collection: key }, sp] = await Promise.all([params, searchParams]);
  const collection = getCollection(key);
  if (!collection) notFound();

  const db = await createSessionClient();
  const { data, error } = await db.from(collection.table).select('*').order('sort_order').order('id');
  if (error) throw new Error(error.message);
  const items = (data ?? []) as Record<string, unknown>[];

  return (
    <>
      <PageHeader
        back={{ href: '/admin/content', label: 'Site content' }}
        title={collection.label}
        description={collection.description}
        actions={
          <>
            <a href={collection.usedOn} target="_blank" rel="noreferrer" className={adminButton('secondary')}>
              <ExternalLink className="h-4 w-4" /> View on site
            </a>
            <Link href={`/admin/content/${collection.key}/new`} className={adminButton('primary')}>
              <Plus className="h-4 w-4" /> Add {collection.singular.toLowerCase()}
            </Link>
          </>
        }
      />
      {sp.saved && (
        <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          Saved — the website has been updated.
        </p>
      )}

      {items.length === 0 ? (
        <EmptyState title={`No ${collection.label.toLowerCase()} yet`}>
          This section is empty on the website until you add items (run <code>npm run db:seed</code> to import the original content).
        </EmptyState>
      ) : (
        <ol className="divide-y divide-navy-900/8 overflow-hidden rounded-xl border border-navy-900/12 bg-white">
          {items.map((item, i) => {
            const id = String(item.id);
            const sub = collection.subtitleField ? item[collection.subtitleField] : null;
            return (
              <li key={id} className="flex items-center gap-3 px-4 py-3 hover:bg-ice/60">
                <div className="flex flex-col">
                  {(['up', 'down'] as const).map((dir) => (
                    <form key={dir} action={moveContentItem}>
                      <input type="hidden" name="collection" value={collection.key} />
                      <input type="hidden" name="id" value={id} />
                      <input type="hidden" name="dir" value={dir} />
                      <button
                        type="submit"
                        disabled={(dir === 'up' && i === 0) || (dir === 'down' && i === items.length - 1)}
                        aria-label={`Move ${dir}`}
                        className="cursor-pointer rounded p-0.5 text-navy-900/50 hover:bg-navy-900/5 hover:text-ink disabled:cursor-default disabled:opacity-25"
                      >
                        {dir === 'up' ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />}
                      </button>
                    </form>
                  ))}
                </div>
                <Link href={`/admin/content/${collection.key}/${id}`} className="min-w-0 flex-1">
                  <p className="truncate font-semibold hover:underline">{String(item[collection.titleField] ?? 'Untitled')}</p>
                  {sub ? <p className="truncate text-sm text-navy-900/60">{String(sub)}</p> : null}
                </Link>
                {!item.is_published && <Badge tone="amber">Hidden</Badge>}
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
