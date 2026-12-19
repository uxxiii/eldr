import { ArrowLeft, BookOpen, CalendarCheck, Wallet } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { LoginForm } from '@/app/admin/login/LoginForm';
import { whatsappLink } from '@/lib/site';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export const metadata: Metadata = {
  title: 'Student & parent login',
  description: 'Sign in to the eldr. portal for homework, attendance, class links and fees.',
  alternates: { canonical: '/login' },
};

const ERRORS: Record<string, string> = {
  'no-access': 'This account doesn’t have portal access yet. Ask your eldr. coach to set it up.',
};

const PERKS = [
  { Icon: BookOpen, text: 'Homework, readings & class links' },
  { Icon: CalendarCheck, text: 'Attendance for every class' },
  { Icon: Wallet, text: 'Fees & UPI payments (parents)' },
];

export default async function FamilyLoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  const wa = whatsappLink('Hi eldr., I need help signing in to the student portal.');

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(160deg,#0a74dd,#0068cc_45%,#0049a0)] px-4 py-12">
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full bg-white/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-48 -left-40 h-[480px] w-[480px] rounded-full bg-sky-300/20 blur-3xl" />

      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to website
        </Link>

        <div className="mb-6 flex items-center gap-2.5 text-white">
          <Image src="/assets/logo-mark-white.png" alt="" width={1035} height={1079} className="h-9 w-auto" />
          <span className="font-display text-2xl font-bold">eldr.</span>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
          <h1 className="text-2xl font-bold">Student &amp; parent login</h1>
          <p className="mt-1 text-sm text-navy-900/70">Welcome back. Use the email and password your eldr. coach shared with you.</p>

          <ul className="mt-5 space-y-2">
            {PERKS.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-sm text-navy-900/80">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0068cc]/10 text-[#0068cc]">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                {text}
              </li>
            ))}
          </ul>

          {!isSupabaseConfigured ? (
            <p className="mt-6 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">The portal isn’t switched on yet. Please check back soon.</p>
          ) : (
            <LoginForm audience="family" initialError={error ? (ERRORS[error] ?? 'Please sign in again.') : null} next={next} />
          )}

          <p className="mt-5 text-center text-sm text-navy-900/70">
            Forgot your password?{' '}
            <a href={wa} target="_blank" rel="noreferrer" className="font-semibold text-[#0068cc] underline-offset-4 hover:underline">
              Message us on WhatsApp
            </a>
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-white/70">
          Not enrolled yet?{' '}
          <Link href="/" className="font-semibold text-white underline underline-offset-4">
            Book a free demo on our website
          </Link>
        </p>
      </div>
    </div>
  );
}
