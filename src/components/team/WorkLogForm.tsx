import { logWork, updateWorkLog } from '@/lib/actions/team';
import { istToday, WORK_ACTIVITIES } from '@/lib/admin-constants';
import { SubmitButton } from '../admin/SubmitButton';
import { Field, inputClass } from '../admin/ui';

export interface WorkLogValues {
  id?: string;
  work_date?: string;
  hours?: number;
  activity?: string;
  batch_id?: string | null;
  description?: string;
}

/** Log (or edit) hours. Server component — posts straight to a server action. */
export function WorkLogForm({
  batches,
  log = {},
  returnTo,
  compact = false,
}: {
  batches: { id: string; name: string }[];
  log?: WorkLogValues;
  returnTo?: 'home' | 'logs';
  compact?: boolean;
}) {
  const p = compact ? 'q-' : 'w-';
  return (
    <form action={log.id ? updateWorkLog : logWork} className="@container space-y-4">
      {log.id && <input type="hidden" name="id" value={log.id} />}
      {returnTo && <input type="hidden" name="return_to" value={returnTo} />}
      <div className="grid grid-cols-2 gap-3 @xl:grid-cols-4">
        <Field label="Date" htmlFor={`${p}date`}>
          <input
            id={`${p}date`}
            name="work_date"
            type="date"
            required
            max={istToday()}
            defaultValue={log.work_date ?? istToday()}
            className={inputClass}
          />
        </Field>
        <Field label="Hours" htmlFor={`${p}hours`}>
          <input
            id={`${p}hours`}
            name="hours"
            type="number"
            required
            min="0.25"
            max="16"
            step="0.25"
            defaultValue={log.hours ?? ''}
            placeholder="1.5"
            className={inputClass}
          />
        </Field>
        <Field label="Activity" htmlFor={`${p}activity`}>
          <select id={`${p}activity`} name="activity" defaultValue={log.activity ?? 'class'} className={inputClass}>
            {WORK_ACTIVITIES.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Batch (optional)" htmlFor={`${p}batch`}>
          <select id={`${p}batch`} name="batch_id" defaultValue={log.batch_id ?? ''} className={inputClass}>
            <option value="">—</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="What did you work on?" htmlFor={`${p}desc`}>
        <textarea
          id={`${p}desc`}
          name="description"
          required
          rows={compact ? 2 : 3}
          defaultValue={log.description ?? ''}
          placeholder="e.g. Junior Tue batch — rebuttal drills, 7/8 present. Shared homework motion."
          className={inputClass}
        />
      </Field>
      <SubmitButton>{log.id ? 'Save & resubmit' : 'Log work'}</SubmitButton>
    </form>
  );
}
