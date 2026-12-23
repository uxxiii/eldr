import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Runs before dashboard requests:
 *  - refreshes the Supabase session cookie
 *  - redirects signed-out visitors to the right login: /login for the student & parent
 *    portal, /admin/login for the team
 * Admin *role* is checked again server-side in the admin layout and in every action.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;
  const isFamily = path === '/login' || path.startsWith('/portal');
  const isLogin = path === '/login' || path.startsWith('/admin/login');
  const loginPath = isFamily ? '/login' : '/admin/login';

  if (!url || !anon) {
    return isLogin ? NextResponse.next() : NextResponse.redirect(new URL(loginPath, request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getClaims() verifies the login token locally (ES256 signing keys) instead of a
  // round trip to Supabase Auth on every request — and still refreshes expired sessions.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims?.sub ? data.claims : null;

  if (!user && !isLogin) {
    const login = new URL(loginPath, request.url);
    login.searchParams.set('next', path);
    return NextResponse.redirect(login);
  }
  // Signed-in users skip the login page — unless they were bounced there for lacking access.
  if (user && isLogin && !request.nextUrl.searchParams.has('error')) {
    return NextResponse.redirect(new URL(isFamily ? '/portal' : '/admin', request.url));
  }
  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/team/:path*', '/portal/:path*', '/login'],
};
