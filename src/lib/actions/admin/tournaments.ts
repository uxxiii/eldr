'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { TOURNAMENTS_TAG } from '@/lib/tournaments';

/** Re-read the tournament spreadsheet right now instead of waiting for the 30-minute refresh. */
export async function syncTournaments() {
  await requireAdmin();
  updateTag(TOURNAMENTS_TAG);
  revalidatePath('/tournaments');
  revalidatePath('/admin/tournaments');
}
