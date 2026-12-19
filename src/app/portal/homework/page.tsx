import { FileText, Link2 } from 'lucide-react';
import type { Metadata } from 'next';
import { Badge, EmptyState, formatDate, PageHeader } from '@/components/admin/ui';
import { requirePortal } from '@/lib/auth';
import { signedUrls } from '@/lib/storage';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Homework' };

type Hw = {
  id: string;
  title: string;
  description: string | null;
  links: { label: string; url: string }[];
  files: { name: string; path: string }[];
  due_date: string | null;
  created_by_name: string | null;
  created_at: string;
  batches: { name: string } | null;
};

export default async function PortalHomework() {
  await requirePortal();
  const db = await createSessionClient();
  // RLS: only homework for batches this student / these children are in.
  const { data } = await db
    .from('assignments')
    .select('id, title, description, links, files, due_date, created_by_name, created_at, batches(name)')
    .order('created_at', { ascending: false })
    .limit(60);
  const items = (data ?? []) as unknown as Hw[];
  const urls = await signedUrls('homework', items.flatMap((h) => h.files.map((f) => f.path)));
  const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

  return (
    <>
      <PageHeader title="Homework" description="Documents and links shared by your coaches." />
      {items.length === 0 ? (
        <EmptyState title="No homework yet">When your coach posts work for your batch, it appears here.</EmptyState>
      ) : (
        <ul className="space-y-4">
          {items.map((h) => (
            <li key={h.id} id={h.id} className="scroll-mt-24 rounded-xl border border-navy-900/12 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-bold">{h.title}</p>
                  <p className="text-xs text-navy-900/60">
                    {h.batches?.name} · {h.created_by_name ?? 'Coach'} · {formatDate(h.created_at)}
                  </p>
                </div>
                {h.due_date && <Badge tone={h.due_date < today ? 'gray' : 'amber'}>Due {formatDate(h.due_date)}</Badge>}
              </div>
              {h.description && <p className="mt-3 text-sm whitespace-pre-wrap text-navy-900/85">{h.description}</p>}
              {(h.links.length > 0 || h.files.length > 0) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {h.links.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-ice px-3 py-2 text-sm font-semibold hover:underline">
                      <Link2 className="h-4 w-4" /> {l.label}
                    </a>
                  ))}
                  {h.files.map((f) => (
                    <a key={f.path} href={urls.get(f.path) ?? '#'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-ice px-3 py-2 text-sm font-semibold hover:underline">
                      <FileText className="h-4 w-4" /> {f.name}
                    </a>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
