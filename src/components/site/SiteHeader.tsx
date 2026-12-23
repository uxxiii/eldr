'use client';

import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { cn } from '../ui';
import { useDemo } from '../demo/DemoProvider';

export interface HeaderProgramme {
  id: string;
  title: string;
  tag: string;
  formatBadge: string;
}

const LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Programmes', href: '/programmes', dropdown: true },
  { label: 'Results', href: '/results' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'For Schools', href: '/schools' },
  { label: 'Motions', href: '/motions' },
  { label: 'Tournaments', href: '/tournaments' },
  { label: 'Blog', href: '/blog' },
];

const isActive = (pathname: string, href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

/** Floating dark pill navbar (the original eldr. nav), sticky so it never covers page content. */
export function SiteHeader({ programmes }: { programmes: HeaderProgramme[] }) {
  const pathname = usePathname();
  const { openDemo } = useDemo();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const linkClass = (href: string) =>
    cn(
      'inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors',
      isActive(pathname, href) ? 'bg-white text-ink' : 'text-white/80 hover:bg-white/10 hover:text-white'
    );

  return (
    // Floats inside the hero panel, stays pinned while scrolling.
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-10 sm:pt-8">
      <header
        className={cn(
          'pointer-events-auto mx-auto flex w-full max-w-[1232px] items-center justify-between gap-2 rounded-2xl border border-white/15 px-3.5 py-2 text-white backdrop-blur-xl transition-[background-color,box-shadow] duration-300 sm:gap-4 sm:px-5 sm:py-2.5',
          scrolled
            ? 'bg-ink/95 shadow-[0_16px_44px_rgba(10,27,51,0.35)]'
            : 'bg-ink/70 shadow-[0_8px_24px_rgba(10,27,51,0.18)]'
        )}
      >
        <Link href="/" className="group flex shrink-0 items-center gap-2.5 text-white" aria-label="eldr. home">
          <Image
            src="/assets/logo-mark-white.png"
            alt=""
            width={1035}
            height={1079}
            priority
            className="h-8 w-auto transition-transform duration-300 group-hover:scale-105"
          />
          <span className="text-2xl font-black tracking-tight">eldr.</span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {LINKS.map((l) =>
            l.dropdown ? (
              <div key={l.href} className="group relative">
                <Link href={l.href} className={linkClass(l.href)} aria-haspopup="true">
                  {l.label}
                  <ChevronDown className="h-3.5 w-3.5 transition-transform group-focus-within:rotate-180 group-hover:rotate-180" />
                </Link>
                <div className="invisible absolute top-full left-0 w-80 pt-3 opacity-0 transition-all duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <div className="rounded-2xl border border-white/10 bg-ink p-2 shadow-2xl">
                    {programmes.map((p) => (
                      <Link
                        key={p.id}
                        href={`/programmes#${p.id}`}
                        className="block rounded-xl px-3 py-2.5 text-white transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <span className="block text-sm font-bold">{p.title}</span>
                        <span className="mt-0.5 block font-mono text-[11px] text-white/60">
                          {p.tag} · {p.formatBadge}
                        </span>
                      </Link>
                    ))}
                    <Link
                      href="/programmes"
                      className="mt-1 block rounded-xl border-t border-white/10 px-3 py-2.5 text-sm font-semibold text-blue-100 hover:bg-white/10 hover:text-white"
                    >
                      All programmes &amp; timings →
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <Link key={l.href} href={l.href} className={linkClass(l.href)} aria-current={isActive(pathname, l.href) ? 'page' : undefined}>
                {l.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-white/70 uppercase xl:inline-flex">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" aria-hidden="true" />
            2027 open
          </span>
          <button
            type="button"
            onClick={() => openDemo()}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-2 text-[11px] font-bold tracking-wide text-ink whitespace-nowrap transition-colors hover:bg-blue-100 sm:gap-1.5 sm:px-4 sm:text-xs"
          >
            Book free demo
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-white hover:bg-white/10 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="pointer-events-auto mx-auto mt-2 max-h-[calc(100dvh-7rem)] max-w-[1232px] overflow-y-auto rounded-2xl border border-white/10 bg-ink p-3 text-white shadow-2xl lg:hidden"
        >
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'block rounded-xl px-3 py-3 text-base font-semibold text-white hover:text-white',
                isActive(pathname, l.href) ? 'bg-white/10' : 'hover:bg-white/10'
              )}
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-1 border-t border-white/10 pt-2">
            {programmes.map((p) => (
              <Link
                key={p.id}
                href={`/programmes#${p.id}`}
                className="block rounded-xl px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white"
              >
                {p.title} <span className="text-white/45">· {p.tag}</span>
              </Link>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openDemo();
            }}
            className="mt-3 w-full cursor-pointer rounded-xl bg-white py-3 text-sm font-bold text-ink"
          >
            Book a free demo
          </button>
        </nav>
      )}
    </div>
  );
}
