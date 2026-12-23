import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '../ui';

/* ------------------------------------------------------------------ */
/* Admin UI primitives — eldr. blue accents on a calm, light surface   */
/* ------------------------------------------------------------------ */

export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="text-sm font-semibold text-navy-900/60 hover:text-ink">
            ← {back.label}
          </Link>
        )}
        <h1 className="mt-1 truncate text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1.5 max-w-3xl text-[0.9375rem] leading-relaxed text-navy-900/65">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className, title, action }: { children: ReactNode; className?: string; title?: ReactNode; action?: ReactNode }) {
  return (
    <section className={cn('rounded-2xl border border-navy-900/[0.08] bg-white p-5 shadow-[0_1px_3px_rgba(10,27,51,0.05)] sm:p-6', className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold tracking-tight text-ink">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatTile({ label, value, hint, href }: { label: string; value: ReactNode; hint?: ReactNode; href?: string }) {
  const inner = (
    <>
      <p className="text-[0.8125rem] font-medium text-navy-900/60">{label}</p>
      <p className="mt-1.5 font-display text-[1.875rem] leading-tight font-bold tracking-tight text-ink tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-navy-900/55">{hint}</p>}
    </>
  );
  const cls = 'block rounded-2xl border border-navy-900/[0.08] bg-white p-5 shadow-[0_1px_3px_rgba(10,27,51,0.05)]';
  return href ? (
    <Link href={href} className={cn(cls, 'transition hover:border-blue/30 hover:shadow-md')}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

const BADGE_TONES = {
  blue: 'bg-blue-50 text-blue-800 ring-blue-700/15',
  amber: 'bg-amber-50 text-amber-800 ring-amber-700/20',
  violet: 'bg-violet-50 text-violet-800 ring-violet-700/15',
  green: 'bg-emerald-50 text-emerald-800 ring-emerald-700/15',
  red: 'bg-red-50 text-red-800 ring-red-700/15',
  gray: 'bg-slate-100 text-slate-700 ring-slate-700/10',
  navy: 'bg-ink text-white ring-ink',
} as const;
export type BadgeTone = keyof typeof BADGE_TONES;

export function Badge({ tone = 'gray', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset', BADGE_TONES[tone])}>
      {children}
    </span>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-navy-900/15 bg-white px-6 py-14 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {children && <div className="mt-1 text-sm text-navy-900/65">{children}</div>}
    </div>
  );
}

/* Tables ------------------------------------------------------------ */

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-navy-900/[0.08] bg-white shadow-[0_1px_3px_rgba(10,27,51,0.05)]">
      <table className="w-full min-w-[640px] text-left text-sm">{children}</table>
    </div>
  );
}
export const th = 'border-b border-navy-900/[0.08] bg-ice/70 px-4 py-3 text-xs font-semibold text-navy-900/60';
export const td = 'border-b border-navy-900/[0.06] px-4 py-3.5 align-middle';

/* Buttons & form fields --------------------------------------------- */

export function adminButton(variant: 'primary' | 'secondary' | 'danger' | 'ghost' = 'primary', className?: string) {
  const base =
    'inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue/40 disabled:cursor-not-allowed disabled:opacity-60';
  const variants = {
    primary: 'bg-blue text-white shadow-[0_1px_2px_rgba(0,104,204,0.25)] hover:bg-[#0058ad]',
    secondary: 'border border-navy-900/15 bg-white text-ink hover:border-navy-900/35 hover:bg-ice/60',
    danger: 'border border-red-700/20 bg-white text-red-700 hover:bg-red-50',
    ghost: 'text-navy-900/70 hover:bg-navy-900/5 hover:text-ink',
  };
  return cn(base, variants[variant], className);
}

export const inputClass =
  'mt-1.5 w-full rounded-xl border border-navy-900/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-navy-900/35 focus:border-blue focus:ring-4 focus:ring-blue/10';

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-navy-900/85">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-navy-900/55">{hint}</p>}
    </div>
  );
}

/* Formatting helpers ------------------------------------------------- */

export function formatDate(value: string | null | undefined, withTime = false) {
  if (!value) return '—';
  const d = new Date(value);
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
    ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  });
}

export function formatINR(amount: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

export function waLink(phone: string | null | undefined) {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
}
