'use client';

import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/browser';
import { adminButton, inputClass } from './ui';

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

/**
 * Uploads to the public "media" bucket and stores the resulting URL
 * in a hidden input named `name`, so it submits with the surrounding form.
 * Also accepts a pasted URL or a /assets/... path.
 */
export function ImageUpload({ name, defaultValue, folder }: { name: string; defaultValue?: string | null; folder: string }) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(defaultValue ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setError(null);
    if (!TYPES.includes(file.type)) return setError('Use a JPG, PNG, WebP or AVIF image.');
    if (file.size > MAX_BYTES) return setError('Image must be under 5 MB.');

    setBusy(true);
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const supabase = createBrowserSupabase();
    const { error } = await supabase.storage.from('media').upload(path, file, { cacheControl: '31536000' });
    setBusy(false);
    if (error) return setError(error.message);
    setUrl(supabase.storage.from('media').getPublicUrl(path).data.publicUrl);
  };

  return (
    <div className="@container mt-1">
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-col gap-3 @lg:flex-row @lg:items-start">
        <div className="flex aspect-video w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-navy-900/15 bg-ice @lg:h-28 @lg:w-40">

          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- preview of arbitrary URL
            <img src={url} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-6 w-6 text-navy-900/40" />
          )}
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={adminButton('secondary')}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              {busy ? 'Uploading…' : url ? 'Replace image' : 'Upload image'}
            </button>
            {url && (
              <button type="button" onClick={() => setUrl('')} className={adminButton('ghost')}>
                <Trash2 className="h-4 w-4" /> Remove
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept={TYPES.join(',')}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f);
              e.target.value = '';
            }}
          />
          <label htmlFor={`${id}-url`} className="sr-only">
            Image URL
          </label>
          <input
            id={`${id}-url`}
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="…or paste an image URL / /assets/photos/…"
            className={inputClass}
          />
          {error && <p className="text-sm text-red-700">{error}</p>}
        </div>
      </div>
    </div>
  );
}
