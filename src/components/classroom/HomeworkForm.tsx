'use client';

import { FileUp, Loader2, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { postAssignment } from '@/lib/actions/classroom';
import { createBrowserSupabase } from '@/lib/supabase/browser';
import { SubmitButton } from '../admin/SubmitButton';
import { adminButton, Field, inputClass } from '../admin/ui';

const MAX = 20 * 1024 * 1024;

/** Post homework: title, notes, links, files (uploaded straight to the private "homework" bucket). */
export function HomeworkForm({ batchId }: { batchId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<{ name: string; path: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (list: FileList) => {
    setError(null);
    setBusy(true);
    const supabase = createBrowserSupabase();
    const added: { name: string; path: string }[] = [];
    for (const f of Array.from(list)) {
      if (f.size > MAX) {
        setError(`${f.name} is over 20 MB.`);
        continue;
      }
      const safe = f.name.replace(/[^\w.\-]+/g, '_').slice(-80);
      const path = `${batchId}/${Date.now()}-${safe}`;
      const { error: e } = await supabase.storage.from('homework').upload(path, f, { contentType: f.type || undefined });
      if (e) setError(`${f.name}: ${e.message}`);
      else added.push({ name: f.name, path });
    }
    setFiles((cur) => [...cur, ...added]);
    setBusy(false);
  };

  return (
    <form
      ref={formRef}
      action={async (fd) => {
        await postAssignment(fd);
        formRef.current?.reset();
        setFiles([]);
      }}
      className="space-y-3"
    >
      <input type="hidden" name="batch_id" value={batchId} />
      <input type="hidden" name="files" value={JSON.stringify(files)} />
      <Field label="Title" htmlFor="hw-title">
        <input id="hw-title" name="title" required placeholder="e.g. Prep: THW ban zoos — 2 arguments each side" className={inputClass} />
      </Field>
      <Field label="Instructions" htmlFor="hw-desc">
        <textarea id="hw-desc" name="description" rows={3} className={inputClass} />
      </Field>
      <Field label="Links (one per line)" htmlFor="hw-links" hint="“Label | https://…” or just the URL — Google Docs, YouTube, articles…">
        <textarea id="hw-links" name="links" rows={2} placeholder="Reading | https://…" className={`${inputClass} font-mono text-xs`} />
      </Field>
      <div>
        <p className="text-sm font-semibold">Files</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={adminButton('secondary')}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
            {busy ? 'Uploading…' : 'Attach files'}
          </button>
          {files.map((f) => (
            <span key={f.path} className="inline-flex items-center gap-1 rounded-md bg-ice px-2 py-1 text-xs">
              {f.name}
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles((c) => c.filter((x) => x.path !== f.path))} className="cursor-pointer">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && void upload(e.target.files)} />
        {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
      </div>
      <Field label="Due date (optional)" htmlFor="hw-due">
        <input id="hw-due" name="due_date" type="date" className={inputClass} />
      </Field>
      <SubmitButton>Post to batch</SubmitButton>
    </form>
  );
}
