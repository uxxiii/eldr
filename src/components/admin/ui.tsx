import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '../ui';

/* ------------------------------------------------------------------ */
/* Admin UI primitives — navy brand, light work surface                */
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
        <h1 className="mt-1 truncate text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-navy-900/70">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className, title, action }: { children: ReactNode; className?: string; title?: ReactNode; action?: ReactNode }) {
  return (
    <section className={cn('rounded-xl border border-navy-900/12 bg-white p-5 shadow-[0_1px_2px_rgba(11,23,57,0.04)]', className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-bold tracking-tight">{title}</h2>}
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
      <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-navy-900/60 uppercase">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-navy-900/65">{hint}</p>}
    </>
  );
  const cls = 'block rounded-xl border border-navy-900/12 bg-white p-5';
  return href ? (
    <Link href={href} className={cn(cls, 'transition-colors hover:border-navy-900/40')}>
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
  navy: 'bg-navy-900 text-white ring-navy-900',
} as const;
export type BadgeTone = keyof typeof BADGE_TONES;

export function Badge({ tone = 'gray', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset', BADGE_TONES[tone])}>
      {children}
    </span>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-navy-900/20 bg-white px-6 py-12 text-center">
      <p className="font-bold">{title}</p>
      {children && <div className="mt-1 text-sm text-navy-900/65">{children}</div>}
    </div>
  );
}

/* Tables ------------------------------------------------------------ */

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-navy-900/12 bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">{children}</table>
    </div>
  );
}
export const th = 'border-b border-navy-900/10 bg-ice px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.12em] text-navy-900/65 uppercase';
export const td = 'border-b border-navy-900/8 px-4 py-3 align-middle';

/* Buttons & form fields --------------------------------------------- */

export function adminButton(variant: 'primary' | 'secondary' | 'danger' | 'ghost' = 'primary', className?: string) {
  const base =
    'inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60';
  const variants = {
    primary: 'bg-navy-900 text-white hover:bg-ink',
    secondary: 'border border-navy-900/20 bg-white text-ink hover:border-navy-900/50',
    danger: 'border border-red-700/20 bg-white text-red-700 hover:bg-red-50',
    ghost: 'text-navy-900/70 hover:bg-navy-900/5 hover:text-ink',
  };
  return cn(base, variants[variant], className);
}

export const inputClass =
  'mt-1 w-full rounded-lg border border-navy-900/20 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-navy-900 focus:ring-2 focus:ring-navy-700/15';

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
      <label htmlFor={htmlFor} className="block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-navy-900/60">{hint}</p>}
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
