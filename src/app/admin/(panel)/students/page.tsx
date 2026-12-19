import { Plus, Search } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { adminButton, Badge, EmptyState, formatDate, inputClass, PageHeader, Table, td, th } from '@/components/admin/ui';
import { cn } from '@/components/ui';
import { STUDENT_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Students' };

type Row = {
  id: string;
  name: string;
  grade: string | null;
  parent_phone: string | null;
  status: string;
  joined_on: string;
  enrolments: { status: string; batches: { name: string } | null }[];
};

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = STUDENT_STATUSES.some((s) => s.value === sp.status) ? sp.status : undefined;
  const q = (sp.q ?? '').replace(/[^\p{L}\p{N} @.+-]/gu, '').trim().slice(0, 60);

  const db = await createSessionClient();
  let query = db
    .from('students')
    .select('id, name, grade, parent_phone, status, joined_on, enrolments(status, batches(name))')
    .order('name');
  if (status) query = query.eq('status', status);
  if (q) query = query.or(`name.ilike.%${q}%,parent_phone.ilike.%${q}%,school.ilike.%${q}%`);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const students = (data ?? []) as unknown as Row[];

  return (
    <>
      <PageHeader
        title="Students"
        description={`${students.length} ${status ? statusMeta(STUDENT_STATUSES, status).label.toLowerCase() : ''} student${students.length === 1 ? '' : 's'}`}
        actions={
          <Link href="/admin/students/new" className={adminButton('primary')}>
            <Plus className="h-4 w-4" /> Add student
          </Link>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav className="flex gap-1" aria-label="Filter by status">
          {[{ value: undefined, label: 'All' }, ...STUDENT_STATUSES].map((t) => (
            <Link
              key={t.label}
              href={t.value ? `/admin/students?status=${t.value}` : '/admin/students'}
              className={cn(
                'rounded-lg px-3 py-1.5 text-sm font-semibold',
                status === t.value ? 'bg-navy-900 text-white' : 'text-navy-900/70 hover:bg-white'
              )}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <form className="relative w-full sm:w-72" action="/admin/students">
          {status && <input type="hidden" name="status" value={status} />}
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-900/40" />
          <label htmlFor="student-search" className="sr-only">
            Search students
          </label>
          <input id="student-search" name="q" defaultValue={q} placeholder="Search name, phone, school" className={cn(inputClass, 'mt-0 pl-9')} />
        </form>
      </div>

      {students.length === 0 ? (
        <EmptyState title="No students found">Convert a lead or add a student manually.</EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <th className={th}>Name</th>
              <th className={th}>Batches</th>
              <th className={th}>Parent phone</th>
              <th className={th}>Status</th>
              <th className={th}>Joined</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => {
              const meta = statusMeta(STUDENT_STATUSES, s.status);
              const batches = s.enrolments.filter((e) => e.status === 'active' && e.batches).map((e) => e.batches!.name);
              return (
                <tr key={s.id} className="hover:bg-ice/60">
                  <td className={td}>
                    <Link href={`/admin/students/${s.id}`} className="font-semibold hover:underline">
                      {s.name}
                    </Link>
                    {s.grade && <p className="text-xs text-navy-900/60">{s.grade}</p>}
                  </td>
                  <td className={cn(td, 'text-navy-900/80')}>{batches.length ? batches.join(', ') : <span className="text-amber-700">Not in a batch</span>}</td>
                  <td className={cn(td, 'whitespace-nowrap')}>{s.parent_phone ?? '—'}</td>
                  <td className={td}>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </td>
                  <td className={cn(td, 'whitespace-nowrap text-navy-900/70')}>{formatDate(s.joined_on)}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </>
  );
}
