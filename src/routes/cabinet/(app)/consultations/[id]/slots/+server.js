// Free times for «Перенести»: the lawyer's schedule, without the moved consultation's own time.
// Read with the lawyer's token (the hooks already checked AAL2 for /cabinet); the database checks the time again.
import { error, json } from '@sveltejs/kit';
import { getConsultation } from '#lib/server/db/consultations.js';
import { busyTimes, getSchedule } from '#lib/server/db/schedule.js';
import { availableSlots } from '#lib/logic/available-slots.js';

/** @type {import('./$types').RequestHandler} */
export async function GET({ params, locals }) {
  if (!locals.supabase || !/^[0-9a-f-]{36}$/i.test(params.id)) error(404);
  const [item, schedule] = await Promise.all([getConsultation(locals.supabase, params.id), getSchedule(locals.supabase)]);
  if (!item || !schedule) error(404);
  const now = new Date();
  const busy = await busyTimes(locals.supabase, now, new Date(now.getTime() + (schedule.rules.daysAhead + 1) * 86400000), item.id);
  // The lawyer may move to any free time from now on, for the consultation's own length.
  const rules = { ...schedule.rules, minHoursBefore: 0, slotMinutes: item.minutes };
  return json({ days: availableSlots({ ...schedule, rules, busy, now }) }, { headers: { 'cache-control': 'no-store' } });
}
