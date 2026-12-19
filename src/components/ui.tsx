import type { ReactNode } from 'react';

/* ------------------------------------------------------------------ */
/* Shared building blocks. Server-safe (no hooks).                     */
/* ------------------------------------------------------------------ */

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

const CONTAINER_WIDTHS = {
  default: 'max-w-6xl',
  narrow: 'max-w-4xl',
  prose: 'max-w-3xl',
} as const;

export function Container({
  children,
  className,
  width = 'default',
}: {
  children: ReactNode;
  className?: string;
  /** Use this instead of a max-w-* class (conflicting max-w classes don't override reliably). */
  width?: keyof typeof CONTAINER_WIDTHS;
}) {
  return (
    <div className={cn('mx-auto w-full px-4 sm:px-6', CONTAINER_WIDTHS[width], className)}>{children}</div>
  );
}

type Tone = 'light' | 'dark';

/** Small uppercase label above headings. `dark` = on navy backgrounds. */
export function Eyebrow({
  children,
  tone = 'light',
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.2em] uppercase',
        tone === 'dark' ? 'text-white/70' : 'text-navy-900/70',
        className
      )}
    >
      {children}
    </p>
  );
}

export type ButtonVariant =
  | 'solid-light' // white button on navy
  | 'outline-light' // ghost button on navy
  | 'solid-dark' // ink button on light backgrounds
  | 'outline-dark'
  | 'text'; // underlined text link

export function buttonStyles(variant: ButtonVariant = 'solid-dark', className?: string) {
  const base =
    'inline-flex items-center justify-center gap-2 text-xs font-bold tracking-wider uppercase transition-all cursor-pointer';
  const box = 'min-h-11 rounded-xl px-6 py-3.5 tracking-[0.04em]';
  const variants: Record<ButtonVariant, string> = {
    'solid-light': `${box} bg-white text-ink hover:bg-blue-100`,
    'outline-light': `${box} border-[1.5px] border-white/60 text-white hover:border-white hover:bg-white/10`,
    'solid-dark': `${box} bg-blue text-white hover:bg-blue-dark`,
    'outline-dark': `${box} border-[1.5px] border-navy-900/20 bg-white text-ink hover:border-navy-900/50`,
    text: 'text-blue normal-case text-base tracking-normal font-semibold hover:underline underline-offset-4 hover:text-blue-dark',
  };
  return cn(base, variants[variant], className);
}

/** Inner-page header: the blue rounded panel from the homepage design (styles in (site)/site.css). */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
  aside,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="page-hero-wrap">
      <div className="page-hero">
        <svg className="page-hero__stars" viewBox="0 0 150 110" aria-hidden="true">
          <polyline points="10,60 50,20 110,30 140,80 80,100 10,60" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.2" />
          <g fill="#FFFFFF" fillOpacity="0.75">
            <circle cx="10" cy="60" r="2.6" />
            <circle cx="50" cy="20" r="2.6" />
            <circle cx="110" cy="30" r="3" />
            <circle cx="140" cy="80" r="2.6" />
            <circle cx="80" cy="100" r="2.6" />
          </g>
        </svg>
        <div className={aside ? 'page-hero__grid' : 'page-hero__grid page-hero__grid--solo'}>
          <div>
            <p className="hero__badge">{eyebrow}</p>
            <h1 className="page-hero__title balance">{title}</h1>
            {description && <p className="page-hero__lead">{description}</p>}
            {children && <div className="page-hero__actions">{children}</div>}
          </div>
          {aside && <div>{aside}</div>}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = 'light',
  action,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  tone?: Tone;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
        <h2 className="mt-2 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{title}</h2>
        {description && (
          <p
            className={cn(
              'mt-3 text-base leading-relaxed',
              tone === 'dark' ? 'text-white/75' : 'text-navy-900/75'
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
