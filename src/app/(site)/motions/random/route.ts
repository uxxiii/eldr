import { NextResponse, type NextRequest } from 'next/server';
import { createPublicClient } from '@/lib/supabase/public';

export const dynamic = 'force-dynamic';

/** /motions/random → redirect to a random published motion. */
export async function GET(request: NextRequest) {
  const db = createPublicClient();
  if (!db) return NextResponse.redirect(new URL('/motions', request.url));
  const { count } = await db.from('motions').select('id', { count: 'exact', head: true }).eq('status', 'published');
  if (!count) return NextResponse.redirect(new URL('/motions', request.url));
  const offset = Math.floor(Math.random() * count);
  const { data } = await db.from('motions').select('id').eq('status', 'published').range(offset, offset).maybeSingle();
  return NextResponse.redirect(new URL(data ? `/motions/${data.id}` : '/motions', request.url));
}
