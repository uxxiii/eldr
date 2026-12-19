import type { BadgeTone } from '@/components/admin/ui';

export const LEAD_STATUSES = [
  { value: 'new', label: 'New', tone: 'blue' },
  { value: 'contacted', label: 'Contacted', tone: 'amber' },
  { value: 'demo_scheduled', label: 'Demo scheduled', tone: 'violet' },
  { value: 'demo_done', label: 'Demo done', tone: 'navy' },
  { value: 'enrolled', label: 'Enrolled', tone: 'green' },
  { value: 'lost', label: 'Lost', tone: 'gray' },
] as const satisfies ReadonlyArray<{ value: string; label: string; tone: BadgeTone }>;

export type LeadStatus = (typeof LEAD_STATUSES)[number]['value'];

export const LEAD_SOURCES = [
  { value: 'demo_form', label: 'Website form' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'phone', label: 'Phone call' },
  { value: 'school', label: 'School' },
  { value: 'referral', label: 'Referral' },
  { value: 'manual', label: 'Other' },
] as const;

export const STUDENT_STATUSES = [
  { value: 'active', label: 'Active', tone: 'green' },
  { value: 'paused', label: 'Paused', tone: 'amber' },
  { value: 'left', label: 'Left', tone: 'gray' },
] as const satisfies ReadonlyArray<{ value: string; label: string; tone: BadgeTone }>;

export const BATCH_STATUSES = [
  { value: 'upcoming', label: 'Upcoming', tone: 'blue' },
  { value: 'active', label: 'Active', tone: 'green' },
  { value: 'completed', label: 'Completed', tone: 'gray' },
] as const satisfies ReadonlyArray<{ value: string; label: string; tone: BadgeTone }>;

export const PAYMENT_METHODS = [
  { value: 'upi', label: 'UPI' },
  { value: 'bank', label: 'Bank transfer' },
  { value: 'cash', label: 'Cash' },
  { value: 'card', label: 'Card' },
  { value: 'other', label: 'Other' },
] as const;

export const MEMBER_ROLES = [
  { value: 'staff', label: 'Staff', tone: 'gray', description: 'Team portal: work logs, tasks, their batches & assigned leads, blog drafts' },
  { value: 'admin', label: 'Admin', tone: 'navy', description: 'Full admin dashboard' },
  { value: 'owner', label: 'Owner', tone: 'violet', description: 'Full access + can manage admins' },
] as const satisfies ReadonlyArray<{ value: string; label: string; tone: BadgeTone; description: string }>;

export const TASK_STATUSES = [
  { value: 'todo', label: 'To do', tone: 'gray' },
  { value: 'in_progress', label: 'In progress', tone: 'blue' },
  { value: 'done', label: 'Done', tone: 'green' },
] as const satisfies ReadonlyArray<{ value: string; label: string; tone: BadgeTone }>;

export const TASK_PRIORITIES = [
  { value: 'low', label: 'Low', tone: 'gray' },
  { value: 'normal', label: 'Normal', tone: 'blue' },
  { value: 'high', label: 'High', tone: 'amber' },
  { value: 'urgent', label: 'Urgent', tone: 'red' },
] as const satisfies ReadonlyArray<{ value: string; label: string; tone: BadgeTone }>;

export const WORK_ACTIVITIES = [
  { value: 'class', label: 'Class taught' },
  { value: 'demo', label: 'Demo class' },
  { value: 'prep', label: 'Prep / planning' },
  { value: 'content', label: 'Content / blog' },
  { value: 'admin', label: 'Admin / calls' },
  { value: 'other', label: 'Other' },
] as const;

export const LOG_STATUSES = [
  { value: 'pending', label: 'Pending', tone: 'amber' },
  { value: 'approved', label: 'Approved', tone: 'green' },
  { value: 'rejected', label: 'Rejected', tone: 'red' },
] as const satisfies ReadonlyArray<{ value: string; label: string; tone: BadgeTone }>;

export function activityLabel(value: string | null | undefined) {
  return WORK_ACTIVITIES.find((a) => a.value === value)?.label ?? value ?? '—';
}

/** Monday (IST) of the week containing `date` as YYYY-MM-DD. */
export function istWeekStartDate(date = new Date()) {
  const ist = new Date(date.getTime() + 5.5 * 3600 * 1000);
  const dow = (ist.getUTCDay() + 6) % 7;
  ist.setUTCDate(ist.getUTCDate() - dow);
  return ist.toISOString().slice(0, 10);
}

/** Today's date in IST as YYYY-MM-DD. */
export function istToday() {
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

export function addDays(isoDate: string, days: number) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function formatHours(h: number) {
  const rounded = Math.round(h * 100) / 100;
  return `${rounded % 1 === 0 ? rounded.toFixed(0) : rounded} h`;
}

export function statusMeta<T extends { value: string; label: string; tone: BadgeTone }>(
  list: readonly T[],
  value: string | null | undefined
) {
  return list.find((s) => s.value === value) ?? { value: value ?? '', label: value ?? '—', tone: 'gray' as BadgeTone };
}
