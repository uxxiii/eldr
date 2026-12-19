'use server';

import { redirect } from 'next/navigation';
import { getCollection } from '@/lib/collections';
import { adminDb, bool, check, int, lines, required, revalidateSite, text } from './helpers';

export async function saveContentItem(fd: FormData) {
  const { db } = await adminDb();
  const collection = getCollection(text(fd, 'collection'));
  if (!collection) throw new Error('Unknown collection.');
  const id = text(fd, 'id');

  // Only columns declared in the config are ever written.
  const row: Record<string, unknown> = {
    sort_order: int(fd, 'sort_order', 0),
    is_published: bool(fd, 'is_published'),
  };
  for (const f of collection.fields) {
    if (f.type === 'list') {
      row[f.name] = lines(fd, f.name);
    } else if (f.type === 'select') {
      const v = text(fd, f.name);
      const allowed = f.options?.map((o) => o.value) ?? [];
      row[f.name] = allowed.includes(v) ? v : allowed[0];
    } else {
      const v = f.required ? required(fd, f.name, f.label, f.max ?? 5000) : text(fd, f.name, f.max ?? 5000);
      row[f.name] = v || null;
    }
  }
  if ('fee_amount' in row && row.fee_amount !== null) {
    const n = Number(String(row.fee_amount).replace(/[₹,\s]/g, ''));
    if (!Number.isFinite(n) || n < 0) throw new Error('Fee must be a number, e.g. 4500.');
    row.fee_amount = n || null;
  }
  if ('slug' in row && typeof row.slug === 'string') {
    row.slug = row.slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  const res = id
    ? await db.from(collection.table).update(row).eq('id', id)
    : await db.from(collection.table).insert(row);
  if (res.error?.code === '23505') throw new Error('That Anchor ID is already used by another item.');
  check(res, `save ${collection.singular.toLowerCase()}`);

  revalidateSite();
  redirect(`/admin/content/${collection.key}?saved=1`);
}

export async function deleteContentItem(fd: FormData) {
  const { db } = await adminDb();
  const collection = getCollection(text(fd, 'collection'));
  if (!collection) throw new Error('Unknown collection.');
  check(await db.from(collection.table).delete().eq('id', required(fd, 'id', 'Item')), 'delete item');
  revalidateSite();
  redirect(`/admin/content/${collection.key}`);
}

/** Moves an item up or down by swapping sort_order with its neighbour. */
export async function moveContentItem(fd: FormData) {
  const { db } = await adminDb();
  const collection = getCollection(text(fd, 'collection'));
  if (!collection) throw new Error('Unknown collection.');
  const id = required(fd, 'id', 'Item');
  const dir = text(fd, 'dir') === 'up' ? 'up' : 'down';

  const { data: rows } = check(
    await db.from(collection.table).select('id, sort_order').order('sort_order').order('id'),
    'load items'
  );
  // Normalise to 0..n-1 then swap.
  const ids: string[] = rows.map((r: { id: string }) => r.id);
  const i = ids.indexOf(id);
  const j = dir === 'up' ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];

  await Promise.all(ids.map((rowId, idx) => db.from(collection.table).update({ sort_order: idx }).eq('id', rowId)));
  revalidateSite();
}
