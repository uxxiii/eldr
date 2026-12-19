import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Team sign in', robots: { index: false } };

const ERRORS: Record<string, string> = {
  'not-admin': 'This account doesn’t have team access. Ask an eldr. admin to add or reactivate you.',
};

export default async function TeamLoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;

  return (
    <div className="bg-navy-circular flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-center gap-2.5 text-white">
          <Image src="/assets/logo-mark-white.png" alt="" width={1035} height={1079} className="h-9 w-auto" />
          <span className="font-display text-2xl font-bold">eldr.</span>
          <span className="rounded-md border border-white/20 px-2 py-0.5 font-mono text-[11px] tracking-widest text-white/70 uppercase">Team</span>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
          <h1 className="text-2xl font-bold">Team sign in</h1>
          <p className="mt-1 text-sm text-navy-900/70">For eldr. admins, coaches and staff.</p>

          {!isSupabaseConfigured ? (
            <div className="mt-6 rounded-lg border border-amber-700/20 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">Supabase isn’t configured yet.</p>
              <p className="mt-1">
                Copy <code>.env.example</code> to <code>.env.local</code>, fill in your project keys and restart the server. See{' '}
                <code>ADMIN_SETUP.md</code>.
              </p>
            </div>
          ) : (
            <LoginForm audience="team" initialError={error ? (ERRORS[error] ?? 'Please sign in again.') : null} next={next} />
          )}
        </div>

        <p className="mt-6 text-center text-sm text-white/70">
          Student or parent?{' '}
          <Link href="/login" className="font-semibold text-white underline underline-offset-4">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
