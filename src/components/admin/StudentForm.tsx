import { saveStudent } from '@/lib/actions/admin/students';
import { STUDENT_STATUSES } from '@/lib/admin-constants';
import { SubmitButton } from './SubmitButton';
import { Field, inputClass } from './ui';

export interface StudentValues {
  id?: string;
  name?: string;
  grade?: string | null;
  school?: string | null;
  city?: string | null;
  parent_name?: string | null;
  parent_phone?: string | null;
  parent_email?: string | null;
  status?: string;
  joined_on?: string | null;
  notes?: string | null;
}

export function StudentForm({ student = {} }: { student?: StudentValues }) {
  return (
    <form action={saveStudent} className="@container space-y-5">
      {student.id && <input type="hidden" name="id" value={student.id} />}
      <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
        <Field label="Student name" htmlFor="name">
          <input id="name" name="name" required defaultValue={student.name} className={inputClass} />
        </Field>
        <Field label="Grade" htmlFor="grade">
          <input id="grade" name="grade" defaultValue={student.grade ?? ''} placeholder="e.g. Grade 8" className={inputClass} />
        </Field>
        <Field label="School" htmlFor="school">
          <input id="school" name="school" defaultValue={student.school ?? ''} className={inputClass} />
        </Field>
        <Field label="City" htmlFor="city">
          <input id="city" name="city" defaultValue={student.city ?? ''} className={inputClass} />
        </Field>
        <Field label="Parent name" htmlFor="parent_name">
          <input id="parent_name" name="parent_name" defaultValue={student.parent_name ?? ''} className={inputClass} />
        </Field>
        <Field label="Parent phone / WhatsApp" htmlFor="parent_phone">
          <input id="parent_phone" name="parent_phone" type="tel" defaultValue={student.parent_phone ?? ''} className={inputClass} />
        </Field>
        <Field label="Parent email" htmlFor="parent_email">
          <input id="parent_email" name="parent_email" type="email" defaultValue={student.parent_email ?? ''} className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Status" htmlFor="status">
            <select id="status" name="status" defaultValue={student.status ?? 'active'} className={inputClass}>
              {STUDENT_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Joined on" htmlFor="joined_on">
            <input
              id="joined_on"
              name="joined_on"
              type="date"
              defaultValue={student.joined_on ?? new Date().toISOString().slice(0, 10)}
              className={inputClass}
            />
          </Field>
        </div>
        <Field label="Notes" htmlFor="notes" className="@lg:col-span-2">
          <textarea id="notes" name="notes" rows={3} defaultValue={student.notes ?? ''} className={inputClass} />
        </Field>
      </div>
      <SubmitButton>{student.id ? 'Save changes' : 'Create student'}</SubmitButton>
    </form>
  );
}
