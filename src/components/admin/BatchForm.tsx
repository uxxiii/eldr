import { saveBatch } from '@/lib/actions/admin/batches';
import { BATCH_STATUSES } from '@/lib/admin-constants';
import { SubmitButton } from './SubmitButton';
import { Field, inputClass } from './ui';

export interface BatchValues {
  id?: string;
  name?: string;
  programme?: string | null;
  level?: string | null;
  schedule?: string | null;
  coach?: string | null;
  coach_id?: string | null;
  fee_amount?: number | null;
  fee_cycle?: string | null;
  capacity?: number;
  start_date?: string | null;
  meeting_link?: string | null;
  status?: string;
}

export function BatchForm({
  batch = {},
  programmes,
  members,
}: {
  batch?: BatchValues;
  programmes: string[];
  members: { user_id: string; name: string }[];
}) {
  return (
    <form action={saveBatch} className="@container space-y-5">
      {batch.id && <input type="hidden" name="id" value={batch.id} />}
      <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
        <Field label="Batch name" htmlFor="name" hint="e.g. Junior · Tue/Thu 6 PM">
          <input id="name" name="name" required defaultValue={batch.name} className={inputClass} />
        </Field>
        <Field label="Programme" htmlFor="programme">
          <select id="programme" name="programme" defaultValue={batch.programme ?? programmes[0]} className={inputClass}>
            {[...new Set([...(batch.programme ? [batch.programme] : []), ...programmes])].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </Field>
        <Field label="Level" htmlFor="level">
          <select id="level" name="level" defaultValue={batch.level ?? 'junior'} className={inputClass}>
            <option value="junior">Junior (5–8)</option>
            <option value="senior">Senior (9–12)</option>
            <option value="mixed">Mixed</option>
          </select>
        </Field>
        <Field label="Schedule" htmlFor="schedule">
          <input id="schedule" name="schedule" defaultValue={batch.schedule ?? ''} placeholder="Tue & Thu · 6:00 PM IST" className={inputClass} />
        </Field>
        <Field label="Coach" htmlFor="coach_id" hint="They’ll see this batch and its roster in their team portal.">
          <select id="coach_id" name="coach_id" defaultValue={batch.coach_id ?? ''} className={inputClass}>
            <option value="">{batch.coach && !batch.coach_id ? `${batch.coach} (not linked)` : 'No coach'}</option>
            {members.map((m) => (
              <option key={m.user_id} value={m.user_id}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Capacity" htmlFor="capacity">
            <input id="capacity" name="capacity" type="number" min={1} max={50} defaultValue={batch.capacity ?? 8} className={inputClass} />
          </Field>
          <Field label="Status" htmlFor="status">
            <select id="status" name="status" defaultValue={batch.status ?? 'active'} className={inputClass}>
              {BATCH_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Fee override (₹)" htmlFor="fee_amount" hint="Blank = use the programme’s fee from Site content">
          <input id="fee_amount" name="fee_amount" inputMode="numeric" defaultValue={batch.fee_amount ?? ''} placeholder="e.g. 5000" className={inputClass} />
        </Field>
        <Field label="Billing cycle override" htmlFor="fee_cycle">
          <select id="fee_cycle" name="fee_cycle" defaultValue={batch.fee_cycle ?? ''} className={inputClass}>
            <option value="">Same as programme</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="one_time">One-time</option>
          </select>
        </Field>
        <Field label="Start date" htmlFor="start_date">
          <input id="start_date" name="start_date" type="date" defaultValue={batch.start_date ?? ''} className={inputClass} />
        </Field>
        <Field label="Meeting link" htmlFor="meeting_link">
          <input id="meeting_link" name="meeting_link" type="url" defaultValue={batch.meeting_link ?? ''} placeholder="https://meet.google.com/…" className={inputClass} />
        </Field>
      </div>
      <SubmitButton>{batch.id ? 'Save changes' : 'Create batch'}</SubmitButton>
    </form>
  );
}
