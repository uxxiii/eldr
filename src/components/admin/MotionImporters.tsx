'use client';

import { Loader2, Upload } from 'lucide-react';
import { useActionState } from 'react';
import { importFromCsv, importFromTabbycat, type ImportState } from '@/lib/actions/admin/motions';
import { MOTION_FORMATS } from '@/lib/motions';
import { adminButton, Field, inputClass } from './ui';

const initial: ImportState = { ok: false };

function Result({ state }: { state: ImportState }) {
  if (!state.message && !state.log?.length) return null;
  return (
    <div className={`mt-4 rounded-lg p-3 text-sm ${state.ok ? 'bg-emerald-50 text-emerald-950' : 'bg-red-50 text-red-900'}`} role="status">
      {state.message && <p className="font-semibold">{state.message}</p>}
      {state.log && state.log.length > 0 && (
        <ul className="mt-2 max-h-56 space-y-0.5 overflow-y-auto font-mono text-xs">
          {state.log.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function TabbycatImporter() {
  const [state, action, pending] = useActionState(importFromTabbycat, initial);
  return (
    <form action={action} className="space-y-4">
      <Field
        label="Tab site URLs"
        htmlFor="urls"
        hint="One per line, e.g. https://wudc2024.calicotab.com — any public Tabbycat tab site. Only motions the tournament has released are imported, with a credit link."
      >
        <textarea id="urls" name="urls" rows={6} required placeholder={'https://wudc2024.calicotab.com\nhttps://eudc2023.calicotab.com'} className={`${inputClass} font-mono`} />
      </Field>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field label="Year (optional)" htmlFor="tc-year" hint="Leave blank to detect">
          <input id="tc-year" name="year" type="number" min={1980} max={2100} className={inputClass} />
        </Field>
        <Field label="Format (optional)" htmlFor="tc-format">
          <select id="tc-format" name="format" defaultValue="" className={inputClass}>
            <option value="">Detect</option>
            {MOTION_FORMATS.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </Field>
        <Field label="Level (optional)" htmlFor="tc-level">
          <select id="tc-level" name="level" defaultValue="" className={inputClass}>
            <option value="">Detect</option>
            <option value="school">School</option>
            <option value="university">University</option>
            <option value="open">Open</option>
          </select>
        </Field>
      </div>
      <button type="submit" disabled={pending} className={adminButton('primary')}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        {pending ? 'Importing… (can take a minute)' : 'Import motions'}
      </button>
      <Result state={state} />
    </form>
  );
}

export function CsvImporter() {
  const [state, action, pending] = useActionState(importFromCsv, initial);
  return (
    <form action={action} className="space-y-4">
      <p className="text-sm text-navy-900/75">
        Columns: <code>motion</code> (required), <code>tournament</code>, <code>year</code>, <code>format</code> (BP/AP/WSDC/PF/LD/Other),{' '}
        <code>level</code> (school/university/open), <code>round</code>, <code>info_slide</code>, <code>topics</code> (separate with ;),{' '}
        <code>source_url</code>. Re-importing the same file updates instead of duplicating.
      </p>
      <label htmlFor="csv" className="sr-only">
        CSV file
      </label>
      <input id="csv" name="file" type="file" accept=".csv,text/csv" required className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-navy-900 file:px-3 file:py-1.5 file:text-white`} />
      <button type="submit" disabled={pending} className={adminButton('primary')}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        {pending ? 'Importing…' : 'Import CSV'}
      </button>
      <Result state={state} />
    </form>
  );
}
