// Settings → Расписание (CabinetSettingsSchedule). Read and save with the lawyer's own token:
// RLS and save_schedule (AAL2) check access in the database.
import { fail } from '@sveltejs/kit';
import business from '#config/business.js';
import { parseSchedule } from '#lib/server/cabinet/schedule-form.js';
import { busyTimes, getSchedule, saveSchedule } from '#lib/server/db/schedule.js';
import { DbError } from '#lib/server/db/errors.js';

const PREVIEW_DAYS = 14;

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  try {
    const now = new Date();
    const [schedule, busy] = await Promise.all([
      getSchedule(locals.supabase),
      busyTimes(locals.supabase, now, new Date(now.getTime() + PREVIEW_DAYS * 86400000))
    ]);
    return { schedule, busy, loadError: schedule ? null : 'SETTINGS_MISSING' };
  } catch (e) {
    return { schedule: null, busy: [], loadError: e instanceof DbError ? e.code : 'UNAVAILABLE' };
  }
}

/** @type {import('./$types').Actions} */
export const actions = {
  save: async ({ request, locals }) => {
    const form = await request.formData();
    const parsed = parseSchedule(String(form.get('schedule') ?? ''));
    const c = business.scheduleChoices;
    if (!parsed.ok) {
      return fail(400, { error: parsed.error, weekday: parsed.weekday ?? null, params: { max: parsed.error.endsWith('hoursBefore') ? c.maxHoursBefore : c.maxDaysAhead } });
    }
    try {
      await saveSchedule(locals.supabase, parsed.schedule);
      return { saved: true };
    } catch (e) {
      // Only the code goes to the log: no schedule data, no names.
      console.error('save_schedule failed', e instanceof DbError ? [e.code, e.params?.pgCode ?? ''] : 'UNAVAILABLE');
      return fail(e instanceof DbError && e.code === 'FORBIDDEN' ? 403 : 400, { dbError: e instanceof DbError ? e.code : 'UNAVAILABLE' });
    }
  }
};
