import { ArrowRight, BookOpenText, CalendarCheck, IndianRupee, Video } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { adminButton, Card, formatDate, formatINR, PageHeader, StatTile } from '@/components/admin/ui';
import { requirePortal } from '@/lib/auth';
import { attendanceFor, attendancePct, batchesByStudent } from '@/lib/portal-data';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Home' };

export default async function PortalHome() {
  const me = await requirePortal();
  const db = await createSessionClient();
  const ids = me.students.map((s) => s.id);
  const [batches, attendance, hwRes, invRes] = await Promise.all([
    batchesByStudent(db, ids),
    attendanceFor(db, ids, 60),
    db.from('assignments').select('id, title, due_date, created_at, batch_id').order('created_at', { ascending: false }).limit(5),
    me.kind === 'parent'
      ? db.from('invoices').select('id, number, description, amount, due_date, status, student_id').in('status', ['due', 'pending_verification']).order('due_date')
      : Promise.resolve({ data: [] }),
  ]);
  const homework = (hwRes.data ?? []) as { id: string; title: string; due_date: string | null; created_at: string; batch_id: string }[];
  const invoices = (invRes.data ?? []) as { id: string; number: string; description: string; amount: number; due_date: string; status: string; student_id: string }[];
  const dueTotal = invoices.filter((i) => i.status === 'due').reduce((s, i) => s + Number(i.amount), 0);
  const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
  const overdue = invoices.filter((i) => i.status === 'due' && i.due_date < today);
  const nameOf = new Map(me.students.map((s) => [s.id, s.name]));

  return (
    <>
      <PageHeader
        title={`Hi, ${me.name.split(' ')[0]}`}
        description={me.kind === 'parent' ? `Parent of ${me.students.map((s) => s.name).join(' & ') || '—'}` : 'Your classes, homework and attendance.'}
      />

      {me.students.length === 0 && (
        <Card>
          <p className="text-sm text-navy-900/75">Your account isn’t linked to a student yet. Please message the eldr. team on WhatsApp.</p>
        </Card>
      )}

      {overdue.length > 0 && (
        <Link href="/portal/fees" className="mb-4 block rounded-xl border border-red-700/20 bg-red-50 px-4 py-3 text-sm text-red-900 hover:bg-red-100">
          <strong>{overdue.length} fee payment{overdue.length > 1 ? 's are' : ' is'} overdue.</strong> Tap to pay now →
        </Link>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Attendance · 60 days" value={(() => { const p = attendancePct(attendance); return p === null ? '—' : `${p}%`; })()} href="/portal/attendance" />
        <StatTile label="Homework posted" value={homework.length} hint="Latest 5" href="/portal/homework" />
        <StatTile label="Classes attended" value={attendance.filter((a) => a.status === 'present' || a.status === 'late').length} hint="Last 60 days" />
        {me.kind === 'parent' ? (
          <StatTile label="Fees due" value={dueTotal ? formatINR(dueTotal) : 'All paid'} href="/portal/fees" />
        ) : (
          <StatTile label="Batches" value={[...batches.values()].flat().length} />
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {me.students.map((s) => (
          <Card key={s.id} title={me.kind === 'parent' ? s.name : 'My batches'}>
            <ul className="divide-y divide-navy-900/8">
              {(batches.get(s.id) ?? []).map((b) => (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{b.name}</p>
                    <p className="text-xs text-navy-900/60">{[b.programme, b.schedule, b.coach && `Coach: ${b.coach}`].filter(Boolean).join(' · ')}</p>
                  </div>
                  {b.meeting_link && (
                    <a href={b.meeting_link} target="_blank" rel="noopener noreferrer" className={adminButton('primary', 'py-1.5')}>
                      <Video className="h-4 w-4" /> Join class
                    </a>
                  )}
                </li>
              ))}
              {(batches.get(s.id) ?? []).length === 0 && <li className="py-2 text-sm text-navy-900/60">Not in a batch yet.</li>}
            </ul>
            {(() => {
              const p = attendancePct(attendance.filter((a) => a.student_id === s.id));
              return p !== null ? (
                <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-navy-900/75">
                  <CalendarCheck className="h-4 w-4" /> Attendance (60 days): <strong className={p < 75 ? 'text-red-700' : 'text-ink'}>{p}%</strong>
                </p>
              ) : null;
            })()}
          </Card>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Latest homework"
          action={
            <Link href="/portal/homework" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
              All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <ul className="divide-y divide-navy-900/8">
            {homework.map((h) => (
              <li key={h.id} className="flex items-center gap-3 py-2.5">
                <BookOpenText className="h-4 w-4 shrink-0 text-navy-900/50" />
                <div className="min-w-0">
                  <Link href={`/portal/homework#${h.id}`} className="block truncate font-semibold hover:underline">
                    {h.title}
                  </Link>
                  <p className="text-xs text-navy-900/60">
                    Posted {formatDate(h.created_at)}
                    {h.due_date ? ` · due ${formatDate(h.due_date)}` : ''}
                  </p>
                </div>
              </li>
            ))}
            {homework.length === 0 && <li className="py-2 text-sm text-navy-900/60">No homework yet.</li>}
          </ul>
        </Card>

        {me.kind === 'parent' && (
          <Card title="Fees">
            <ul className="divide-y divide-navy-900/8">
              {invoices.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                  <div>
                    <p className="font-semibold">
                      {formatINR(Number(i.amount))} <span className="font-normal text-navy-900/60">· {nameOf.get(i.student_id)}</span>
                    </p>
                    <p className="text-xs text-navy-900/60">
                      {i.description} · due {formatDate(i.due_date)}
                    </p>
                  </div>
                  {i.status === 'due' ? (
                    <Link href={`/portal/pay/${i.id}`} className={adminButton('primary', 'py-1.5')}>
                      <IndianRupee className="h-4 w-4" /> Pay now
                    </Link>
                  ) : (
                    <span className="text-xs font-semibold text-amber-800">Being verified</span>
                  )}
                </li>
              ))}
              {invoices.length === 0 && <li className="py-2 text-sm text-navy-900/60">Nothing due. Thank you!</li>}
            </ul>
          </Card>
        )}
      </div>
    </>
  );
}
