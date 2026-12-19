import { ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { COLLECTIONS } from '@/lib/collections';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Site content' };

export default async function ContentIndexPage() {
  await requireAdmin();
  const db = await createSessionClient();
  const counts = await Promise.all(
    COLLECTIONS.map((c) => db.from(c.table).select('id', { count: 'exact', head: true }).then((r) => r.count ?? 0))
  );

  return (
    <>
      <PageHeader
        title="Site content"
        description="Edit what appears on the public website. Changes go live within seconds."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {COLLECTIONS.map((c, i) => (
          <Link
            key={c.key}
            href={`/admin/content/${c.key}`}
            className="group flex items-start justify-between gap-4 rounded-xl border border-navy-900/12 bg-white p-5 transition-colors hover:border-navy-900/40"
          >
            <div>
              <p className="font-bold">{c.label}</p>
              <p className="mt-1 text-sm text-navy-900/70">{c.description}</p>
              <p className="mt-3 font-mono text-[11px] tracking-wider text-navy-900/55 uppercase">
                {counts[i]} item{counts[i] === 1 ? '' : 's'} · {c.usedOn}
              </p>
            </div>
            <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-navy-900/40 transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </>
  );
}
