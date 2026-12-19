import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';

export type PortalBatch = { id: string; name: string; schedule: string | null; meeting_link: string | null; coach: string | null; programme: string | null };

/** Active batches per student (RLS limits to the signed-in student/parent's children). */
export async function batchesByStudent(db: SupabaseClient, studentIds: string[]) {
  if (!studentIds.length) return new Map<string, PortalBatch[]>();
  const { data } = await db
    .from('enrolments')
    .select('student_id, batches(id, name, schedule, meeting_link, coach, programme)')
    .in('student_id', studentIds)
    .eq('status', 'active');
  const map = new Map<string, PortalBatch[]>();
  for (const e of (data ?? []) as unknown as { student_id: string; batches: PortalBatch | null }[]) {
    if (!e.batches) continue;
    map.set(e.student_id, [...(map.get(e.student_id) ?? []), e.batches]);
  }
  return map;
}

export type AttendanceRow = { session_id: string; student_id: string; status: string; class_sessions: { session_date: string; topic: string | null; batch_id: string } | null };

export async function attendanceFor(db: SupabaseClient, studentIds: string[], sinceDays = 120) {
  if (!studentIds.length) return [] as AttendanceRow[];
  const since = new Date(Date.now() - sinceDays * 86400000).toISOString().slice(0, 10);
  const { data } = await db
    .from('attendance')
    .select('session_id, student_id, status, class_sessions!inner(session_date, topic, batch_id)')
    .in('student_id', studentIds)
    .gte('class_sessions.session_date', since);
  return ((data ?? []) as unknown as AttendanceRow[]).sort((a, b) =>
    (b.class_sessions?.session_date ?? '').localeCompare(a.class_sessions?.session_date ?? '')
  );
}

export function attendancePct(rows: AttendanceRow[]) {
  if (!rows.length) return null;
  return Math.round((rows.filter((r) => r.status === 'present' || r.status === 'late').length / rows.length) * 100);
}
