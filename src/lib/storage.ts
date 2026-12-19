import 'server-only';
import { createServiceClient } from './supabase/service';

/**
 * Short-lived download links for private buckets (homework, payment proofs).
 * Call ONLY after the caller's access has been checked (e.g. the row was readable under RLS).
 */
export async function signedUrls(bucket: 'homework' | 'payment-proofs', paths: string[], seconds = 60 * 60) {
  const svc = createServiceClient();
  const out = new Map<string, string>();
  if (!svc || paths.length === 0) return out;
  const { data } = await svc.storage.from(bucket).createSignedUrls(paths, seconds);
  for (const d of data ?? []) if (d.path && d.signedUrl) out.set(d.path, d.signedUrl);
  return out;
}
