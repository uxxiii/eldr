'use client';

import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { adminButton, inputClass } from '@/components/admin/ui';
import { createBrowserSupabase } from '@/lib/supabase/browser';

export type LoginAudience = 'team' | 'family';

const HOME: Record<LoginAudience, string> = { team: '/admin', family: '/portal' };
const ALLOWED: Record<LoginAudience, RegExp> = { team: /^\/(admin|team)(\/|$)/, family: /^\/portal(\/|$)/ };

/**
 * One form, two doors. The team page (/admin/login) only lets team members in, and the
 * family page (/login) only students and parents — anyone at the wrong door is signed
 * straight back out and pointed to the right one.
 */
export function LoginForm({ audience, initialError, next }: { audience: LoginAudience; initialError: string | null; next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<{ text: string; href?: string; cta?: string } | null>(initialError ? { text: initialError } : null);
  const [loading, setLoading] = useState(false);

  const target = next && ALLOWED[audience].test(next) && !next.startsWith('/admin/login') ? next : HOME[audience];

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createBrowserSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      setError({ text: error?.message === 'Invalid login credentials' ? 'Wrong email or password.' : (error?.message ?? 'Could not sign in.') });
      setLoading(false);
      return;
    }

    // Which kind of account is this? (Each user can read only their own row.)
    const uid = data.user.id;
    const [{ data: member }, { data: family }] = await Promise.all([
      supabase.from('admin_users').select('is_active').eq('user_id', uid).maybeSingle(),
      supabase.from('portal_accounts').select('is_active').eq('user_id', uid).maybeSingle(),
    ]);
    const isTeam = !!member?.is_active;
    const isFamily = !!family?.is_active;

    if ((audience === 'team' && !isTeam) || (audience === 'family' && !isFamily)) {
      await supabase.auth.signOut();
      setLoading(false);
      if (audience === 'team' && isFamily) {
        setError({ text: 'This is the team login. Students and parents sign in on the family login.', href: '/login', cta: 'Go to student & parent login' });
      } else if (audience === 'family' && isTeam) {
        setError({ text: 'This is the student & parent login. Team members sign in on the team login.', href: '/admin/login', cta: 'Go to team login' });
      } else {
        setError({ text: 'This account doesn’t have access yet. Ask the eldr. team to add or reactivate you.' });
      }
      return;
    }

    router.replace(target);
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-semibold">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-semibold">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </div>
      {error && (
        <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          <p>{error.text}</p>
          {error.href && (
            <Link href={error.href} className="mt-1 inline-block font-semibold underline">
              {error.cta} →
            </Link>
          )}
        </div>
      )}
      <button type="submit" disabled={loading} className={adminButton('primary', 'w-full py-2.5')}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Sign in
      </button>
    </form>
  );
}
