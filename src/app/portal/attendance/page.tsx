import type { Metadata } from 'next';
import { Badge, Card, EmptyState, formatDate, PageHeader, StatTile } from '@/components/admin/ui';
import { requirePortal } from '@/lib/auth';
import { attendanceFor, attendancePct } from '@/lib/portal-data';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Attendance' };

const TONE = { present: 'green', late: 'amber', absent: 'red', excused: 'gray' } as const;

export default async function PortalAttendance() {
  const me = await requirePortal();
  const db = await createSessionClient();
  const rows = await attendanceFor(db, me.students.map((s) => s.id), 365);
  const { data: batchData } = await db.from('batches').select('id, name');
  const batchName = new Map(((batchData ?? []) as { id: string; name: string }[]).map((b) => [b.id, b.name]));

  return (
    <>
      <PageHeader title="Attendance" description="Marked by the coach after every live class." />
      {me.students.map((s) => {
        const mine = rows.filter((r) => r.student_id === s.id);
        const last30 = mine.filter((r) => (r.class_sessions?.session_date ?? '') >= new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10));
        const p = attendancePct(mine);
        return (
          <section key={s.id} className="mb-8">
            {me.students.length > 1 && <h2 className="mb-3 text-xl font-bold">{s.name}</h2>}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatTile label="Overall" value={p === null ? '—' : `${p}%`} hint="Present or late, last 12 months" />
              <StatTile label="Last 30 days" value={(() => { const q = attendancePct(last30); return q === null ? '—' : `${q}%`; })()} />
              <StatTile label="Classes" value={mine.length} />
              <StatTile label="Missed" value={mine.filter((r) => r.status === 'absent').length} />
            </div>
            {mine.length === 0 ? (
              <div className="mt-4">
                <EmptyState title="No classes marked yet" />
              </div>
            ) : (
              <Card className="mt-4">
                <ul className="divide-y divide-navy-900/8">
                  {mine.map((r) => (
                    <li key={r.session_id} className="flex items-center justify-between gap-3 py-2.5">
                      <div>
                        <p className="text-sm font-semibold">{formatDate(r.class_sessions?.session_date)}</p>
                        <p className="text-xs text-navy-900/60">
                          {[batchName.get(r.class_sessions?.batch_id ?? ''), r.class_sessions?.topic].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <Badge tone={TONE[r.status as keyof typeof TONE] ?? 'gray'}>{r.status[0].toUpperCase() + r.status.slice(1)}</Badge>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </section>
        );
      })}
    </>
  );
}
