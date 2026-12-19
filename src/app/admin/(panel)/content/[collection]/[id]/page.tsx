import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Card, Field, inputClass, PageHeader } from '@/components/admin/ui';
import { deleteContentItem, saveContentItem } from '@/lib/actions/admin/content';
import { requireAdmin } from '@/lib/auth';
import { getCollection, type FieldConfig } from '@/lib/collections';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Edit content' };

function FieldInput({ field, value, folder }: { field: FieldConfig; value: unknown; folder: string }) {
  const id = `f-${field.name}`;
  switch (field.type) {
    case 'textarea':
      return <textarea id={id} name={field.name} rows={5} required={field.required} maxLength={field.max} defaultValue={(value as string) ?? ''} className={inputClass} />;
    case 'list':
      return (
        <textarea
          id={id}
          name={field.name}
          rows={5}
          defaultValue={Array.isArray(value) ? value.join('\n') : ''}
          className={inputClass}
        />
      );
    case 'select':
      return (
        <select id={id} name={field.name} defaultValue={(value as string) ?? field.options?.[0]?.value} className={inputClass}>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case 'image':
      return <ImageUpload name={field.name} defaultValue={(value as string) ?? ''} folder={folder} />;
    default:
      return <input id={id} name={field.name} required={field.required} maxLength={field.max} defaultValue={(value as string) ?? ''} className={inputClass} />;
  }
}

export default async function ContentItemPage({ params }: { params: Promise<{ collection: string; id: string }> }) {
  await requireAdmin();
  const { collection: key, id } = await params;
  const collection = getCollection(key);
  if (!collection) notFound();

  const isNew = id === 'new';
  let item: Record<string, unknown> = { is_published: true };
  const db = await createSessionClient();
  if (isNew) {
    const { data } = await db.from(collection.table).select('sort_order').order('sort_order', { ascending: false }).limit(1);
    item.sort_order = ((data?.[0]?.sort_order as number | undefined) ?? -1) + 1;
  } else {
    const { data } = await db.from(collection.table).select('*').eq('id', id).maybeSingle();
    if (!data) notFound();
    item = data;
  }

  const title = isNew ? `Add ${collection.singular.toLowerCase()}` : String(item[collection.titleField] ?? collection.singular);

  return (
    <>
      <PageHeader back={{ href: `/admin/content/${collection.key}`, label: collection.label }} title={title} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <form action={saveContentItem} className="space-y-5">
            <input type="hidden" name="collection" value={collection.key} />
            {!isNew && <input type="hidden" name="id" value={id} />}
            <input type="hidden" name="sort_order" value={String(item.sort_order ?? 0)} />

            {collection.fields.map((f) =>
              f.type === 'image' ? (
                <div key={f.name}>
                  <p className="text-sm font-semibold">{f.label}</p>
                  <FieldInput field={f} value={item[f.name]} folder={collection.key} />
                  {f.hint && <p className="mt-1 text-xs text-navy-900/60">{f.hint}</p>}
                </div>
              ) : (
                <Field key={f.name} label={f.label} htmlFor={`f-${f.name}`} hint={f.hint}>
                  <FieldInput field={f} value={item[f.name]} folder={collection.key} />
                </Field>
              )
            )}

            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" name="is_published" defaultChecked={Boolean(item.is_published)} className="h-4 w-4 accent-navy-900" />
              Show on website
            </label>

            <SubmitButton>{isNew ? 'Add' : 'Save changes'}</SubmitButton>
          </form>
        </Card>

        {!isNew && (
          <Card title="Danger zone" className="h-fit">
            <form action={deleteContentItem}>
              <input type="hidden" name="collection" value={collection.key} />
              <input type="hidden" name="id" value={id} />
              <p className="text-sm text-navy-900/75">Tip: untick “Show on website” to hide it without deleting.</p>
              <SubmitButton variant="danger" className="mt-3" confirm="Delete this item permanently?">
                Delete
              </SubmitButton>
            </form>
          </Card>
        )}
      </div>
    </>
  );
}
