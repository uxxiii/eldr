import { saveTask } from '@/lib/actions/admin/tasks';
import { TASK_PRIORITIES, TASK_STATUSES } from '@/lib/admin-constants';
import { SubmitButton } from './SubmitButton';
import { Field, inputClass } from './ui';

export interface TaskValues {
  id?: string;
  title?: string;
  description?: string | null;
  assigned_to?: string | null;
  due_date?: string | null;
  priority?: string;
  status?: string;
}

export function TaskForm({
  task = {},
  members,
  defaultAssignee,
}: {
  task?: TaskValues;
  members: { user_id: string; name: string }[];
  defaultAssignee?: string;
}) {
  return (
    <form action={saveTask} className="@container space-y-4">
      {task.id && <input type="hidden" name="id" value={task.id} />}
      <Field label="Task" htmlFor="t-title">
        <input id="t-title" name="title" required defaultValue={task.title} placeholder="e.g. Prepare IDL bootcamp motions" className={inputClass} />
      </Field>
      <Field label="Details" htmlFor="t-desc">
        <textarea id="t-desc" name="description" rows={4} defaultValue={task.description ?? ''} className={inputClass} />
      </Field>
      <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
        <Field label="Assign to" htmlFor="t-assignee">
          <select id="t-assignee" name="assigned_to" defaultValue={task.assigned_to ?? defaultAssignee ?? ''} className={inputClass}>
            <option value="">Unassigned</option>
            {members.map((m) => (
              <option key={m.user_id} value={m.user_id}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Due date" htmlFor="t-due">
          <input id="t-due" name="due_date" type="date" defaultValue={task.due_date ?? ''} className={inputClass} />
        </Field>
        <Field label="Priority" htmlFor="t-priority">
          <select id="t-priority" name="priority" defaultValue={task.priority ?? 'normal'} className={inputClass}>
            {TASK_PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status" htmlFor="t-status">
          <select id="t-status" name="status" defaultValue={task.status ?? 'todo'} className={inputClass}>
            {TASK_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <SubmitButton>{task.id ? 'Save task' : 'Create task'}</SubmitButton>
    </form>
  );
}
