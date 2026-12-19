'use server';

import { createServiceClient } from '../supabase/service';

export interface DemoRequestInput {
  studentName: string;
  grade: string;
  programme: string;
  parentPhone: string;
  parentEmail?: string;
  pagePath?: string;
  /** Honeypot — real users never fill this hidden field. */
  website?: string;
}

export interface DemoRequestResult {
  ok: boolean;
  /** True when the lead was stored in the database. */
  saved: boolean;
  error?: string;
}

const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function submitDemoRequest(input: DemoRequestInput): Promise<DemoRequestResult> {
  // Bots fill every field; pretend success so they don't retry.
  if (input.website) return { ok: true, saved: false };

  const studentName = clip(input.studentName, 120);
  const parentPhone = clip(input.parentPhone, 30);
  const parentEmail = clip(input.parentEmail, 160) || null;
  const digits = parentPhone.replace(/\D/g, '');

  if (studentName.length < 2) return { ok: false, saved: false, error: 'Please enter the student’s name.' };
  if (digits.length < 8 || digits.length > 15)
    return { ok: false, saved: false, error: 'Please enter a valid phone number.' };
  if (parentEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmail))
    return { ok: false, saved: false, error: 'Please enter a valid email or leave it blank.' };

  const supabase = createServiceClient();
  if (!supabase) return { ok: true, saved: false }; // DB not configured yet — WhatsApp fallback.

  // Basic flood protection: same phone within 10 minutes is treated as a duplicate.
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count } = await supabase
    .from('leads')
    .select('id', { count: 'exact', head: true })
    .eq('parent_phone', parentPhone)
    .gte('created_at', since);
  if ((count ?? 0) > 0) return { ok: true, saved: true };

  const { error } = await supabase.from('leads').insert({
    student_name: studentName,
    grade: clip(input.grade, 60),
    programme: clip(input.programme, 120),
    parent_phone: parentPhone,
    parent_email: parentEmail,
    page_path: clip(input.pagePath, 200),
    source: 'demo_form',
  });

  if (error) {
    console.error('[submitDemoRequest]', error.message);
    return { ok: true, saved: false };
  }
  return { ok: true, saved: true };
}
