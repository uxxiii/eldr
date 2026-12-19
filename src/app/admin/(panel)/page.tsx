import { ArrowRight, CalendarClock, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PipelineChart, WeeklyLeadsChart, type WeekBucket } from '@/components/admin/charts';
import { SeatMeter } from '@/components/admin/SeatMeter';
import { adminButton, Badge, Card, formatDate, formatINR, PageHeader, StatTile } from '@/components/admin/ui';
import { LEAD_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Dashboard' };

const IST_OFFSET = 5.5 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
const WEEKS = 12;

/** Monday 00:00 IST of the week containing `t`, as a UTC timestamp. */
function istWeekStart(t: number) {
  const ist = new Date(t + IST_OFFSET);
  const daysSinceMonday = (ist.getUTCDay() + 6) % 7;
  const mondayIst = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - daysSinceMonday * DAY;
  return mondayIst - IST_OFFSET;
}

const short = (t: number) =>
  new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const db = await createSessionClient();

  const now = Date.now();
  const thisWeek = istWeekStart(now);
  const firstWeek = thisWeek - (WEEKS - 1) * 7 * DAY;
  const istNow = new Date(now + IST_OFFSET);
  const monthStart = `${istNow.getUTCFullYear()}-${String(istNow.getUTCMonth() + 1).padStart(2, '0')}-01`;
  const ninetyDaysAgo = new Date(now - 90 * DAY).toISOString();

  const [recentWeeks, statusCounts, cohort, students, batches, payments, upcoming, latest] = await Promise.all([
    db.from('leads').select('created_at').gte('created_at', new Date(firstWeek).toISOString()),
    Promise.all(LEAD_STATUSES.map((s) => db.from('leads').select('id', { count: 'exact', head: true }).eq('status', s.value))),
    db.from('leads').select('status').gte('created_at', ninetyDaysAgo),
    db.from('students').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    db.from('batches').select('id, name, schedule, capacity, enrolments(status)').eq('status', 'active').order('name'),
    db.from('payments').select('amount').gte('paid_on', monthStart),
    db
      .from('leads')
      .select('id, student_name, programme, demo_at')
      .eq('status', 'demo_scheduled')
      .gte('demo_at', new Date(now - 2 * 60 * 60 * 1000).toISOString())
      .order('demo_at')
      .limit(5),
    db.from('leads').select('id, student_name, programme, status, created_at').order('created_at', { ascending: false }).limit(6),
  ]);

  // Weekly buckets
  const weeks: WeekBucket[] = Array.from({ length: WEEKS }, (_, i) => {
    const start = firstWeek + i * 7 * DAY;
    return { label: short(start), rangeLabel: `${short(start)} – ${short(start + 6 * DAY)}`, count: 0 };
  });
  for (const l of recentWeeks.data ?? []) {
    const idx = Math.floor((istWeekStart(new Date(l.created_at).getTime()) - firstWeek) / (7 * DAY));
    if (idx >= 0 && idx < WEEKS) weeks[idx].count++;
  }
  const leadsThisWeek = weeks[WEEKS - 1].count;
  const leadsLastWeek = weeks[WEEKS - 2].count;

  const counts = statusCounts.map((r) => r.count ?? 0);
  const newCount = counts[0];
  const cohortRows = cohort.data ?? [];
  const enrolled90 = cohortRows.filter((r) => r.status === 'enrolled').length;
  const conversion = cohortRows.length ? Math.round((enrolled90 / cohortRows.length) * 100) : null;

  type BatchRow = { id: string; name: string; schedule: string | null; capacity: number; enrolments: { status: string }[] };
  const batchRows = ((batches.data ?? []) as BatchRow[]).map((b) => ({
    ...b,
    filled: b.enrolments.filter((e) => e.status === 'active').length,
  }));
  const seats = batchRows.reduce((s, b) => s + b.capacity, 0);
  const filled = batchRows.reduce((s, b) => s + b.filled, 0);
  const collected = (payments.data ?? []).reduce((s, p) => s + Number(p.amount), 0);

  const hour = istNow.getUTCHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const delta = leadsThisWeek - leadsLastWeek;

  return (
    <>
      <PageHeader
        title={`${greeting}, ${admin.name.split(' ')[0]}`}
        description={new Date(now).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' })}
        actions={
          <>
            <Link href="/admin/leads/new" className={adminButton('secondary')}>
              <Plus className="h-4 w-4" /> Lead
            </Link>
            <Link href="/admin/blog/new" className={adminButton('secondary')}>
              <Plus className="h-4 w-4" /> Blog post
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatTile label="New leads" value={newCount} hint="Waiting for first contact" href="/admin/leads?status=new" />
        <StatTile
          label="Leads this week"
          value={leadsThisWeek}
          hint={delta === 0 ? 'Same as last week' : `${delta > 0 ? '+' : ''}${delta} vs last week`}
        />
        <StatTile
          label="Conversion · 90 days"
          value={conversion === null ? '—' : `${conversion}%`}
          hint={`${enrolled90} enrolled of ${cohortRows.length} leads`}
        />
        <StatTile label="Active students" value={students.count ?? 0} hint={`${filled}/${seats} seats filled`} href="/admin/students?status=active" />
        <StatTile label="Fees this month" value={formatINR(collected)} href="/admin/payments" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title="Leads per week" className="xl:col-span-2" action={<span className="text-xs text-navy-900/60">Last 12 weeks · IST</span>}>
          <WeeklyLeadsChart weeks={weeks} />
        </Card>
        <Card title="Pipeline" action={<span className="text-xs text-navy-900/60">All leads by status</span>}>
          <PipelineChart
            stages={LEAD_STATUSES.map((s, i) => ({ label: s.label, count: counts[i], href: `/admin/leads?status=${s.value}` }))}
          />
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card
          title="Latest leads"
          action={
            <Link href="/admin/leads" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
              All leads <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <ul className="divide-y divide-navy-900/8">
            {(latest.data ?? []).map((l) => {
              const meta = statusMeta(LEAD_STATUSES, l.status);
              return (
                <li key={l.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <Link href={`/admin/leads/${l.id}`} className="block truncate font-semibold hover:underline">
                      {l.student_name}
                    </Link>
                    <p className="truncate text-xs text-navy-900/60">
                      {l.programme ?? '—'} · {formatDate(l.created_at)}
                    </p>
                  </div>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </li>
              );
            })}
            {!latest.data?.length && <li className="py-2 text-sm text-navy-900/60">No leads yet.</li>}
          </ul>
        </Card>

        <Card title="Upcoming demos">
          <ul className="divide-y divide-navy-900/8">
            {(upcoming.data ?? []).map((d) => (
              <li key={d.id} className="flex items-start gap-3 py-2.5">
                <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-navy-900/50" />
                <div className="min-w-0">
                  <Link href={`/admin/leads/${d.id}`} className="block truncate font-semibold hover:underline">
                    {d.student_name}
                  </Link>
                  <p className="text-xs text-navy-900/60">
                    {formatDate(d.demo_at, true)}
                    {d.programme ? ` · ${d.programme}` : ''}
                  </p>
                </div>
              </li>
            ))}
            {!upcoming.data?.length && (
              <li className="py-2 text-sm text-navy-900/60">
                No demos scheduled. Set a lead to “Demo scheduled” with a date to see it here.
              </li>
            )}
          </ul>
        </Card>

        <Card
          title="Active batches"
          action={
            <Link href="/admin/batches" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
              All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <ul className="divide-y divide-navy-900/8">
            {batchRows.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <Link href={`/admin/batches/${b.id}`} className="block truncate font-semibold hover:underline">
                    {b.name}
                  </Link>
                  {b.schedule && <p className="truncate text-xs text-navy-900/60">{b.schedule}</p>}
                </div>
                <SeatMeter filled={b.filled} capacity={b.capacity} />
              </li>
            ))}
            {batchRows.length === 0 && <li className="py-2 text-sm text-navy-900/60">No active batches.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
