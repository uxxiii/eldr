import { NextResponse, type NextRequest } from 'next/server';
import { generateInvoices } from '@/lib/fees';
import { getSettings } from '@/lib/settings';
import { createServiceClient } from '@/lib/supabase/service';

export const dynamic = 'force-dynamic';

/**
 * Monthly bill run (Vercel Cron → vercel.json). Protected by CRON_SECRET:
 * Vercel sends "Authorization: Bearer <CRON_SECRET>" automatically when the env var is set.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorised' }, { status: 401 });
  }
  const db = createServiceClient();
  if (!db) return NextResponse.json({ error: 'service key missing' }, { status: 500 });
  const month = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 7);
  const { fees } = await getSettings();
  const result = await generateInvoices(db, month, fees.due_day);
  return NextResponse.json({ month, ...result });
}
