import { addTaskComment, setTaskStatus } from '@/lib/actions/team';
import { TASK_PRIORITIES, TASK_STATUSES, statusMeta } from '@/lib/admin-constants';
import { SubmitButton } from '../admin/SubmitButton';
import { Badge, formatDate, inputClass } from '../admin/ui';
import { cn } from '../ui';

export function PriorityBadge({ priority }: { priority: string }) {
  const meta = statusMeta(TASK_PRIORITIES, priority);
  if (priority === 'normal' || priority === 'low') return null;
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function DueText({ due, done }: { due: string | null; done?: boolean }) {
  if (!due) return null;
  const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
  const overdue = !done && due < today;
  const isToday = due === today;
  return (
    <span className={cn('text-xs', overdue ? 'font-semibold text-red-700' : isToday ? 'font-semibold text-amber-800' : 'text-navy-900/60')}>
      {overdue ? 'Overdue · ' : isToday ? 'Due today · ' : 'Due '}
      {formatDate(due)}
    </span>
  );
}

/** Segmented status switcher — one tiny form per option. */
export function TaskStatusSwitch({ id, status }: { id: string; status: string }) {
  return (
    <div className="inline-flex rounded-lg border border-navy-900/15 bg-white p-0.5" role="group" aria-label="Task status">
      {TASK_STATUSES.map((s) => (
        <form key={s.value} action={setTaskStatus}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value={s.value} />
          <button
            type="submit"
            aria-pressed={status === s.value}
            className={cn(
              'cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
              status === s.value ? 'bg-navy-900 text-white' : 'text-navy-900/70 hover:bg-navy-900/5'
            )}
          >
            {s.label}
          </button>
        </form>
      ))}
    </div>
  );
}

export interface Comment {
  id: string;
  author_name: string | null;
  body: string;
  created_at: string;
}

export function CommentThread({ taskId, comments }: { taskId: string; comments: Comment[] }) {
  return (
    <div>
      <ol className="space-y-4">
        {comments.map((c) => (
          <li key={c.id} className="border-l-2 border-navy-900/15 pl-4">
            <p className="text-sm whitespace-pre-wrap">{c.body}</p>
            <p className="mt-1 text-xs text-navy-900/55">
              {c.author_name ?? 'Team'} · {formatDate(c.created_at, true)}
            </p>
          </li>
        ))}
        {comments.length === 0 && <li className="text-sm text-navy-900/55">No updates yet.</li>}
      </ol>
      <form action={addTaskComment} className="mt-5 space-y-3">
        <input type="hidden" name="task_id" value={taskId} />
        <label htmlFor="comment" className="sr-only">
          Add an update
        </label>
        <textarea id="comment" name="body" required rows={3} placeholder="Add an update or question…" className={inputClass} />
        <SubmitButton variant="secondary">Post update</SubmitButton>
      </form>
    </div>
  );
}
