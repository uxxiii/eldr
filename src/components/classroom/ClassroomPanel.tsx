import { FileText, Link2, Trash2 } from 'lucide-react';
import { deleteAssignment, deleteSession, saveAttendance } from '@/lib/actions/classroom';
import { istToday } from '@/lib/admin-constants';
import { signedUrls } from '@/lib/storage';
import { createSessionClient } from '@/lib/supabase/server';
import { SubmitButton } from '../admin/SubmitButton';
import { Card, Field, formatDate, inputClass } from '../admin/ui';
import { cn } from '../ui';
import { HomeworkForm } from './HomeworkForm';

export interface RosterStudent {
  id: string;
  name: string;
}

type Session = { id: string; session_date: string; topic: string | null; taken_by_name: string | null; attendance: { student_id: string; status: string }[] };
type Assignment = {
  id: string;
  title: string;
  description: string | null;
  links: { label: string; url: string }[];
  files: { name: string; path: string }[];
  due_date: string | null;
  created_by_name: string | null;
  created_at: string;
};

const MARK: Record<string, { short: string; cls: string }> = {
  present: { short: 'P', cls: 'bg-emerald-100 text-emerald-800' },
  late: { short: 'L', cls: 'bg-amber-100 text-amber-800' },
  absent: { short: 'A', cls: 'bg-red-100 text-red-800' },
  excused: { short: 'E', cls: 'bg-slate-100 text-slate-700' },
};

/** Attendance + homework for one batch. Used by coaches (/team) and admins. RLS scopes what each can change. */
export async function ClassroomPanel({ batchId, roster }: { batchId: string; roster: RosterStudent[] }) {
  const db = await createSessionClient();
  const [{ data: sessionData }, { data: hwData }] = await Promise.all([
    db
      .from('class_sessions')
      .select('id, session_date, topic, taken_by_name, attendance(student_id, status)')
      .eq('batch_id', batchId)
      .order('session_date', { ascending: false })
      .limit(10),
    db.from('assignments').select('*').eq('batch_id', batchId).order('created_at', { ascending: false }).limit(20),
  ]);
  const sessions = (sessionData ?? []) as unknown as Session[];
  const homework = (hwData ?? []) as unknown as Assignment[];
  const urls = await signedUrls('homework', homework.flatMap((h) => h.files.map((f) => f.path)));

  const pct = (sid: string) => {
    const marks = sessions.flatMap((s) => s.attendance.filter((a) => a.student_id === sid));
    if (!marks.length) return null;
    return Math.round((marks.filter((m) => m.status === 'present' || m.status === 'late').length / marks.length) * 100);
  };

  return (
    <div className="space-y-6">
      <Card title="Take attendance">
        {roster.length === 0 ? (
          <p className="text-sm text-navy-900/60">No students in this batch yet.</p>
        ) : (
          <form action={saveAttendance} className="space-y-4">
            <input type="hidden" name="batch_id" value={batchId} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[180px_1fr]">
              <Field label="Class date" htmlFor="att-date">
                <input id="att-date" name="session_date" type="date" required max={istToday()} defaultValue={istToday()} className={inputClass} />
              </Field>
              <Field label="Topic covered (optional)" htmlFor="att-topic">
                <input id="att-topic" name="topic" placeholder="e.g. Rebuttal drills — POIs" className={inputClass} />
              </Field>
            </div>
            <ul className="divide-y divide-navy-900/8 rounded-lg border border-navy-900/10">
              {roster.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                  <input type="hidden" name="student_ids" value={s.id} />
                  <span className="text-sm font-semibold">{s.name}</span>
                  <fieldset className="flex gap-1" aria-label={`Attendance for ${s.name}`}>
                    {(['present', 'late', 'absent', 'excused'] as const).map((st) => (
                      <label
                        key={st}
                        className="cursor-pointer rounded-md border border-navy-900/15 px-2.5 py-1 text-xs font-semibold capitalize has-checked:border-ink has-checked:bg-ink has-checked:text-white"
                      >
                        <input type="radio" name={`status_${s.id}`} value={st} defaultChecked={st === 'present'} className="sr-only" />
                        {st}
                      </label>
                    ))}
                  </fieldset>
                </li>
              ))}
            </ul>
            <p className="text-xs text-navy-900/60">Saving the same date again updates that class.</p>
            <SubmitButton>Save attendance</SubmitButton>
          </form>
        )}
      </Card>

      {sessions.length > 0 && (
        <Card title="Recent classes">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="text-left">
                  <th className="py-2 pr-3 font-mono text-[11px] font-semibold text-navy-900/60 uppercase">Student</th>
                  {sessions
                    .slice()
                    .reverse()
                    .map((s) => (
                      <th key={s.id} className="px-1 py-2 text-center font-mono text-[11px] font-semibold text-navy-900/60" title={s.topic ?? ''}>
                        {formatDate(s.session_date).replace(/ \d{4}$/, '')}
                      </th>
                    ))}
                  <th className="py-2 pl-2 text-right font-mono text-[11px] font-semibold text-navy-900/60 uppercase">%</th>
                </tr>
              </thead>
              <tbody>
                {roster.map((st) => {
                  const p = pct(st.id);
                  return (
                    <tr key={st.id} className="border-t border-navy-900/8">
                      <td className="py-2 pr-3 font-semibold whitespace-nowrap">{st.name}</td>
                      {sessions
                        .slice()
                        .reverse()
                        .map((s) => {
                          const m = s.attendance.find((a) => a.student_id === st.id);
                          const meta = m ? MARK[m.status] : null;
                          return (
                            <td key={s.id} className="px-1 py-2 text-center">
                              {meta ? (
                                <span className={cn('inline-flex h-6 w-6 items-center justify-center rounded text-[11px] font-bold', meta.cls)} title={m!.status}>
                                  {meta.short}
                                </span>
                              ) : (
                                <span className="text-navy-900/30">·</span>
                              )}
                            </td>
                          );
                        })}
                      <td className={cn('py-2 pl-2 text-right font-semibold tabular-nums', p !== null && p < 75 && 'text-red-700')}>{p === null ? '—' : `${p}%`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-semibold text-navy-900/70">Delete a class…</summary>
            <ul className="mt-2 space-y-1">
              {sessions.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
                  <span>
                    {formatDate(s.session_date)} {s.topic ? `· ${s.topic}` : ''} {s.taken_by_name ? `· ${s.taken_by_name}` : ''}
                  </span>
                  <form action={deleteSession}>
                    <input type="hidden" name="batch_id" value={batchId} />
                    <input type="hidden" name="id" value={s.id} />
                    <SubmitButton variant="ghost" confirm="Delete this class and its attendance?">
                      <Trash2 className="h-4 w-4" />
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          </details>
        </Card>
      )}

      <Card title="Post homework">
        <HomeworkForm batchId={batchId} />
      </Card>

      {homework.length > 0 && (
        <Card title="Homework posted">
          <ul className="divide-y divide-navy-900/8">
            {homework.map((h) => (
              <li key={h.id} className="py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{h.title}</p>
                    <p className="text-xs text-navy-900/60">
                      {h.created_by_name ?? 'Team'} · {formatDate(h.created_at)}
                      {h.due_date ? ` · due ${formatDate(h.due_date)}` : ''}
                    </p>
                    {h.description && <p className="mt-1 text-sm whitespace-pre-wrap text-navy-900/80">{h.description}</p>}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {h.links.map((l) => (
                        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-md bg-ice px-2 py-1 text-xs font-semibold hover:underline">
                          <Link2 className="h-3 w-3" /> {l.label}
                        </a>
                      ))}
                      {h.files.map((f) => (
                        <a key={f.path} href={urls.get(f.path) ?? '#'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-md bg-ice px-2 py-1 text-xs font-semibold hover:underline">
                          <FileText className="h-3 w-3" /> {f.name}
                        </a>
                      ))}
                    </div>
                  </div>
                  <form action={deleteAssignment}>
                    <input type="hidden" name="batch_id" value={batchId} />
                    <input type="hidden" name="id" value={h.id} />
                    <SubmitButton variant="ghost" confirm="Delete this homework?">
                      <Trash2 className="h-4 w-4" />
                    </SubmitButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
