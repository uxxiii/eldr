import 'server-only';
import { cache } from 'react';
import { createPublicClient } from './supabase/public';

export interface UpiSettings {
  vpa: string;
  payee: string;
  note: string;
}
export interface FeeSettings {
  due_day: number;
  reminder_days_before: number;
}

const DEFAULT_UPI: UpiSettings = { vpa: '9661063981@ptaxis', payee: 'Siddhant Gautam', note: 'Scan with any UPI app' };
const DEFAULT_FEES: FeeSettings = { due_day: 7, reminder_days_before: 3 };

export const getSettings = cache(async () => {
  const db = createPublicClient();
  if (!db) return { upi: DEFAULT_UPI, fees: DEFAULT_FEES };
  const { data } = await db.from('site_settings').select('key, value');
  const map = new Map((data ?? []).map((r: { key: string; value: unknown }) => [r.key, r.value]));
  return {
    upi: { ...DEFAULT_UPI, ...((map.get('upi') as Partial<UpiSettings>) ?? {}) },
    fees: { ...DEFAULT_FEES, ...((map.get('fees') as Partial<FeeSettings>) ?? {}) },
  };
});
