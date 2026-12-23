'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';
import { normalizeOverrides, TOURNAMENT_SETTINGS_KEY, type CustomTournament, type TournamentOverrides } from '@/lib/tournament-listing';
import { TOURNAMENTS_TAG, type TournamentFormat, type TournamentLevel } from '@/lib/tournaments';

function refresh() {
  revalidatePath('/tournaments');
  revalidatePath('/admin/tournaments');
}

/** Re-read the tournament spreadsheet right now instead of waiting for the 30-minute refresh. */
export async function syncTournaments() {
  await requireAdmin();
  updateTag(TOURNAMENTS_TAG);
  refresh();
}

/** Read → change → save the admin's tournament overrides (one small JSON row). */
async function updateOverrides(change: (o: TournamentOverrides) => TournamentOverrides) {
  await requireAdmin();
  const db = await createSessionClient();
  const { data, error } = await db.from('site_settings').select('value').eq('key', TOURNAMENT_SETTINGS_KEY).maybeSingle();
  if (error) throw new Error(`Could not load tournament settings: ${error.message}`);
  const next = change(normalizeOverrides(data?.value));
  const { error: saveError } = await db
    .from('site_settings')
    .upsert({ key: TOURNAMENT_SETTINGS_KEY, value: next, updated_at: new Date().toISOString() });
  if (saveError) throw new Error(`Could not save: ${saveError.message}`);
  refresh();
}

const str = (fd: FormData, k: string, max = 300) => String(fd.get(k) ?? '').trim().slice(0, max);
const url = (fd: FormData, k: string) => {
  const v = str(fd, k, 600);
  if (!v) return '';
  const full = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    return new URL(full).toString();
  } catch {
    throw new Error(`“${v}” isn’t a valid link.`);
  }
};
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

export async function saveCustomTournament(fd: FormData) {
  const name = str(fd, 'name', 160);
  if (name.length < 3) throw new Error('Give the tournament a name.');
  const start = str(fd, 'start', 10);
  const endRaw = str(fd, 'end', 10);
  if (!isDate(start)) throw new Error('Pick a start date.');
  if (endRaw && (!isDate(endRaw) || endRaw < start)) throw new Error('The end date must be on or after the start date.');
  const level = (str(fd, 'level') === 'school' ? 'school' : 'university') as TournamentLevel;
  const format = (['BP', 'AP', 'WSDC', 'Other'].includes(str(fd, 'format')) ? str(fd, 'format') : 'Other') as TournamentFormat;
  const modeRaw = str(fd, 'mode');
  const mode = (['online', 'in-person', 'hybrid'].includes(modeRaw) ? modeRaw : 'online') as CustomTournament['mode'];

  const id = str(fd, 'id', 80) || `custom-${randomUUID()}`;
  const entry: CustomTournament = {
    id,
    name,
    level,
    format,
    formatLabel: format === 'Other' ? str(fd, 'format_label', 40) || 'Other' : format,
    mode,
    location: str(fd, 'location', 120),
    start,
    end: endRaw || null,
    timezone: str(fd, 'timezone', 40),
    regUrl: url(fd, 'reg_url'),
    infoUrl: url(fd, 'info_url'),
    fees: str(fd, 'fees', 300),
    note: str(fd, 'note', 300),
    featured: fd.get('featured') === 'on',
  };

  await updateOverrides((o) => ({
    ...o,
    custom: o.custom.some((c) => c.id === id) ? o.custom.map((c) => (c.id === id ? entry : c)) : [...o.custom, entry],
  }));
  redirect('/admin/tournaments?saved=1');
}

export async function deleteCustomTournament(fd: FormData) {
  const id = str(fd, 'id', 80);
  await updateOverrides((o) => ({ ...o, custom: o.custom.filter((c) => c.id !== id) }));
}

export async function hideTournament(fd: FormData) {
  const id = str(fd, 'id', 200);
  if (!id) return;
  await updateOverrides((o) => ({ ...o, hidden: o.hidden.includes(id) ? o.hidden : [...o.hidden, id] }));
}

export async function unhideTournament(fd: FormData) {
  const id = str(fd, 'id', 200);
  await updateOverrides((o) => ({ ...o, hidden: o.hidden.filter((h) => h !== id) }));
}
