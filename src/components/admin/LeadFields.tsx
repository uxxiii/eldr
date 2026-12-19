import { LEAD_SOURCES } from '@/lib/admin-constants';
import { Field, inputClass } from './ui';

export interface LeadValues {
  student_name?: string;
  grade?: string | null;
  programme?: string | null;
  parent_name?: string | null;
  parent_phone?: string;
  parent_email?: string | null;
  source?: string;
}

/** Shared fields for creating / editing a lead. */
export function LeadFields({ lead = {} }: { lead?: LeadValues }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Student name" htmlFor="student_name">
        <input id="student_name" name="student_name" required defaultValue={lead.student_name} className={inputClass} />
      </Field>
      <Field label="Grade" htmlFor="grade">
        <input id="grade" name="grade" defaultValue={lead.grade ?? ''} placeholder="e.g. Grade 7" className={inputClass} />
      </Field>
      <Field label="Programme interest" htmlFor="programme">
        <input id="programme" name="programme" defaultValue={lead.programme ?? ''} className={inputClass} />
      </Field>
      <Field label="Source" htmlFor="source">
        <select id="source" name="source" defaultValue={lead.source ?? 'whatsapp'} className={inputClass}>
          {LEAD_SOURCES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Parent name" htmlFor="parent_name">
        <input id="parent_name" name="parent_name" defaultValue={lead.parent_name ?? ''} className={inputClass} />
      </Field>
      <Field label="Parent phone / WhatsApp" htmlFor="parent_phone">
        <input id="parent_phone" name="parent_phone" type="tel" required defaultValue={lead.parent_phone} className={inputClass} />
      </Field>
      <Field label="Parent email" htmlFor="parent_email" className="sm:col-span-2">
        <input id="parent_email" name="parent_email" type="email" defaultValue={lead.parent_email ?? ''} className={inputClass} />
      </Field>
    </div>
  );
}
