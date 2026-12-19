import 'server-only';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

/** Verifies the caller is an admin and returns an RLS-scoped client. */
export async function adminDb() {
  const admin = await requireAdmin();
  const db = await createSessionClient();
  return { admin, db };
}

/** Throw a readable error from a Supabase response; on success `data` is non-null. */
export function check<T extends { error: { message: string } | null; data?: unknown }>(
  res: T,
  what: string
): T & { data: NonNullable<T['data']> } {
  if (res.error) throw new Error(`Could not ${what}: ${res.error.message}`);
  return res as T & { data: NonNullable<T['data']> };
}

export function text(fd: FormData, key: string, max = 2000): string {
  const v = fd.get(key);
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

export function optional(fd: FormData, key: string, max = 2000): string | null {
  return text(fd, key, max) || null;
}

export function required(fd: FormData, key: string, label: string, max = 2000): string {
  const v = text(fd, key, max);
  if (!v) throw new Error(`${label} is required.`);
  return v;
}

export function lines(fd: FormData, key: string): string[] {
  return text(fd, key, 10000)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}

export function int(fd: FormData, key: string, fallback = 0): number {
  const n = Number.parseInt(text(fd, key), 10);
  return Number.isFinite(n) ? n : fallback;
}

export function bool(fd: FormData, key: string): boolean {
  return fd.get(key) === 'on' || fd.get(key) === 'true';
}

export function oneOf<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

/** "2027-01-15T18:30" (IST, from datetime-local) → ISO string. */
export function istDateTime(fd: FormData, key: string): string | null {
  const v = text(fd, key);
  if (!v) return null;
  const d = new Date(`${v}:00+05:30`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Refresh every public page after content changes. */
export function revalidateSite() {
  revalidatePath('/', 'layout');
}
