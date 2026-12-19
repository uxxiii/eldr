import { MessageCircle, Plus, Search } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, EmptyState, formatDate, inputClass, PageHeader, Table, td, th, adminButton, waLink } from '@/components/admin/ui';
import { cn } from '@/components/ui';
import { LEAD_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Leads' };

const PAGE_SIZE = 50;

type Lead = {
  id: string;
  created_at: string;
  student_name: string;
  grade: string | null;
  programme: string | null;
  parent_phone: string;
  status: string;
  demo_at: string | null;
  source: string;
};

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const status = LEAD_STATUSES.some((s) => s.value === sp.status) ? sp.status : undefined;
  // Strip characters that have meaning in PostgREST filter syntax.
  const q = (sp.q ?? '').replace(/[^\p{L}\p{N} @.+-]/gu, '').trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(sp.page ?? '1', 10) || 1);

  const db = await createSessionClient();
  let query = db
    .from('leads')
    .select('id, created_at, student_name, grade, programme, parent_phone, status, demo_at, source', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (status) query = query.eq('status', status);
  if (q) query = query.or(`student_name.ilike.%${q}%,parent_phone.ilike.%${q}%,parent_email.ilike.%${q}%`);

  const [list, ...counts] = await Promise.all([
    query,
    db.from('leads').select('id', { count: 'exact', head: true }),
    ...LEAD_STATUSES.map((s) => db.from('leads').select('id', { count: 'exact', head: true }).eq('status', s.value)),
  ]);
  if (list.error) throw new Error(list.error.message);
  const leads = (list.data ?? []) as Lead[];
  const total = list.count ?? 0;
  const [all, ...byStatus] = counts.map((c) => c.count ?? 0);

  const tabHref = (s?: string) => {
    const p = new URLSearchParams();
    if (s) p.set('status', s);
    if (q) p.set('q', q);
    const str = p.toString();
    return `/admin/leads${str ? `?${str}` : ''}`;
  };

  return (
    <>
      <PageHeader
        title="Leads"
        description="Every demo request and enquiry, from first message to enrolment."
        actions={
          <Link href="/admin/leads/new" className={adminButton('primary')}>
            <Plus className="h-4 w-4" /> Add lead
          </Link>
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav className="-mx-1 flex gap-1 overflow-x-auto pb-1" aria-label="Filter by status">
          {[{ value: undefined, label: 'All', count: all }, ...LEAD_STATUSES.map((s, i) => ({ ...s, count: byStatus[i] }))].map(
            (t) => (
              <Link
                key={t.label}
                href={tabHref(t.value)}
                aria-current={status === t.value ? 'page' : undefined}
                className={cn(
                  'shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap',
                  status === t.value ? 'bg-navy-900 text-white' : 'text-navy-900/70 hover:bg-white'
                )}
              >
                {t.label} <span className="tabular-nums opacity-60">{t.count}</span>
              </Link>
            )
          )}
        </nav>
        <form className="relative w-full lg:w-72" action="/admin/leads">
          {status && <input type="hidden" name="status" value={status} />}
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-900/40" />
          <label htmlFor="lead-search" className="sr-only">
            Search leads
          </label>
          <input id="lead-search" name="q" defaultValue={q} placeholder="Search name, phone, email" className={cn(inputClass, 'mt-0 pl-9')} />
        </form>
      </div>

      {leads.length === 0 ? (
        <EmptyState title={q || status ? 'No leads match' : 'No leads yet'}>
          {q || status ? 'Try another filter.' : 'Demo requests from the website will appear here automatically.'}
        </EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <th className={th}>Received</th>
              <th className={th}>Student</th>
              <th className={th}>Programme</th>
              <th className={th}>Parent phone</th>
              <th className={th}>Status</th>
              <th className={th}>Demo</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => {
              const meta = statusMeta(LEAD_STATUSES, l.status);
              const wa = waLink(l.parent_phone);
              return (
                <tr key={l.id} className="hover:bg-ice/60">
                  <td className={cn(td, 'whitespace-nowrap text-navy-900/70')}>{formatDate(l.created_at)}</td>
                  <td className={td}>
                    <Link href={`/admin/leads/${l.id}`} className="font-semibold hover:underline">
                      {l.student_name}
                    </Link>
                    {l.grade && <p className="text-xs text-navy-900/60">{l.grade}</p>}
                  </td>
                  <td className={cn(td, 'text-navy-900/80')}>{l.programme ?? '—'}</td>
                  <td className={cn(td, 'whitespace-nowrap')}>
                    {wa ? (
                      <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:underline">
                        <MessageCircle className="h-3.5 w-3.5 text-emerald-700" />
                        {l.parent_phone}
                      </a>
                    ) : (
                      l.parent_phone
                    )}
                  </td>
                  <td className={td}>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </td>
                  <td className={cn(td, 'whitespace-nowrap text-navy-900/70')}>{l.demo_at ? formatDate(l.demo_at, true) : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}

      {total > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-navy-900/65">
            {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link className={adminButton('secondary')} href={`${tabHref(status)}${tabHref(status).includes('?') ? '&' : '?'}page=${page - 1}`}>
                Previous
              </Link>
            )}
            {page * PAGE_SIZE < total && (
              <Link className={adminButton('secondary')} href={`${tabHref(status)}${tabHref(status).includes('?') ? '&' : '?'}page=${page + 1}`}>
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
