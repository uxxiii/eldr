'use client';

import {
  BookOpenText,
  CalendarCheck,
  Library,
  Trophy,
  ReceiptText,
  Settings,
  CircleUserRound,
  ClipboardList,
  Clock3,
  ExternalLink,
  GraduationCap,
  Home,
  IndianRupee,
  Inbox,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  ShieldCheck,
  UsersRound,
  UserRoundCog,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/browser';
import { cn } from '../ui';

type BadgeKey = 'leads' | 'worklogs' | 'tasks' | 'blog' | 'fees' | 'payments';
type NavItem = { href: string; label: string; icon: typeof Home; exact?: boolean; badge?: BadgeKey; section?: string };

const ADMIN_NAV: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/leads', label: 'Leads', icon: Inbox, badge: 'leads' },
  { href: '/admin/students', label: 'Students', icon: GraduationCap },
  { href: '/admin/batches', label: 'Batches', icon: UsersRound },
  { href: '/admin/fees', label: 'Fees & bills', icon: IndianRupee, badge: 'payments' },
  { href: '/admin/payments', label: 'Payment log', icon: ReceiptText },
  { href: '/admin/team', label: 'Team', icon: UserRoundCog, section: 'Team' },
  { href: '/admin/tasks', label: 'Tasks', icon: ClipboardList },
  { href: '/admin/worklogs', label: 'Work logs', icon: Clock3, badge: 'worklogs' },
  { href: '/admin/blog', label: 'Blog', icon: BookOpenText, section: 'Website', badge: 'blog' },
  { href: '/admin/motions', label: 'Motion bank', icon: Library },
  { href: '/admin/tournaments', label: 'Tournaments', icon: Trophy },
  { href: '/admin/content', label: 'Site content', icon: LayoutGrid },
  { href: '/admin/settings', label: 'Payment settings', icon: Settings },
];

const PORTAL_NAV: NavItem[] = [
  { href: '/portal', label: 'Home', icon: Home, exact: true },
  { href: '/portal/homework', label: 'Homework', icon: BookOpenText },
  { href: '/portal/attendance', label: 'Attendance', icon: CalendarCheck },
  { href: '/portal/fees', label: 'Fees & payments', icon: IndianRupee, badge: 'fees' },
];

const TEAM_NAV: NavItem[] = [
  { href: '/team', label: 'Home', icon: Home, exact: true },
  { href: '/team/logs', label: 'Work log', icon: Clock3 },
  { href: '/team/tasks', label: 'My tasks', icon: ClipboardList, badge: 'tasks' },
  { href: '/team/batches', label: 'My batches', icon: UsersRound },
  { href: '/team/leads', label: 'My leads', icon: Inbox, badge: 'leads' },
  { href: '/team/blog', label: 'Blog drafts', icon: BookOpenText },
];

export function AdminShell({
  variant = 'admin',
  member,
  badges = {},
  hide = [],
  children,
}: {
  variant?: 'admin' | 'team' | 'portal';
  member: { name: string; email: string; role: string; isAdmin: boolean };
  badges?: Partial<Record<BadgeKey, number>>;
  /** Nav hrefs to hide (e.g. fees for a student login). */
  hide?: string[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const items = variant === 'admin' ? ADMIN_NAV : variant === 'portal' ? PORTAL_NAV.filter((i) => !hide.includes(i.href)) : TEAM_NAV;
  const accountHref = variant === 'admin' ? '/admin/account' : variant === 'portal' ? '/portal/account' : '/team/account';

  const signOut = async () => {
    await createBrowserSupabase().auth.signOut();
    router.replace(variant === 'portal' ? '/login' : '/admin/login');
    router.refresh();
  };

  const navLink = (href: string, label: string, Icon: typeof Home, active: boolean, count?: number) => (
    <Link
      key={href}
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 rounded-xl px-3 py-[7px] text-[0.875rem] transition-colors',
        active ? 'bg-white font-semibold text-ink shadow-sm' : 'font-medium text-white/70 hover:bg-white/[0.08] hover:text-white'
      )}
    >
      <Icon className={cn('h-[17px] w-[17px] shrink-0', active ? 'text-blue' : 'opacity-80')} />
      <span className="flex-1">{label}</span>
      {count ? (
        <span className={cn('min-w-5 rounded-full px-1.5 text-center text-[11px] leading-5 font-bold tabular-nums', active ? 'bg-blue text-white' : 'bg-blue text-white')}>
          {count}
        </span>
      ) : null}
    </Link>
  );

  const nav = (
    <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-3 [scrollbar-width:thin]" aria-label={variant === 'admin' ? 'Admin' : 'Team portal'}>
      {items.map(({ href, label, icon, exact, badge, section }) => (
        <div key={href}>
          {section && <p className="mt-5 mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-white/35 uppercase">{section}</p>}
          {navLink(href, label, icon, exact ? pathname === href : pathname.startsWith(href), badge ? badges[badge] : undefined)}
        </div>
      ))}

      <div className="mt-auto space-y-0.5 border-t border-white/10 pt-3 pb-4">
        {variant === 'admin'
          ? navLink('/team', 'My work log', Clock3, false)
          : variant === 'team' && member.isAdmin && navLink('/admin', 'Admin dashboard', ShieldCheck, false)}
        <a
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-3 py-[7px] text-[0.875rem] font-medium text-white/70 hover:bg-white/[0.08] hover:text-white"
        >
          <ExternalLink className="h-[17px] w-[17px] opacity-80" /> View website
        </a>
        <Link
          href={accountHref}
          className={cn(
            'flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/[0.08]',
            pathname === accountHref && 'bg-white/10'
          )}
        >
          <CircleUserRound className="h-4 w-4 shrink-0 text-white/70" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-white">{member.name}</span>
            <span className="block truncate text-xs text-white/55">
              {member.email} · {member.role}
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={signOut}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-[7px] text-[0.875rem] font-medium text-white/70 hover:bg-white/[0.08] hover:text-white"
        >
          <LogOut className="h-[17px] w-[17px] opacity-80" /> Sign out
        </button>
      </div>
    </nav>
  );

  const home = variant === 'admin' ? '/admin' : variant === 'portal' ? '/portal' : '/team';
  const tag = variant === 'admin' ? 'Admin' : variant === 'portal' ? 'Portal' : 'Team';
  const brand = (
    <Link href={home} className="flex shrink-0 items-center gap-2 px-6 pt-6 pb-4 text-white">
      <Image src="/assets/logo-mark-white.png" alt="" width={1035} height={1079} className="h-7 w-auto" />
      <span className="font-display text-xl font-bold">eldr.</span>
      <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-white/70 uppercase">{tag}</span>
    </Link>
  );

  return (
    <div className="lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-navy-950 lg:flex">
        {brand}
        {nav}
      </aside>

      <div className="sticky top-0 z-30 flex items-center justify-between bg-navy-950 px-4 py-3 text-white lg:hidden">
        <Link href={home} className="font-display text-lg font-bold">
          eldr. <span className="font-mono text-[10px] tracking-widest text-white/55 uppercase">{tag}</span>
        </Link>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="cursor-pointer p-1">
          <Menu className="h-6 w-6" />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-navy-950">
            <div className="flex items-center justify-between pr-4">
              {brand}
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="cursor-pointer p-1 text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">{children}</main>
    </div>
  );
}
