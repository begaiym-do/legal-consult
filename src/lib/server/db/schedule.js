// The lawyer's schedule (Settings → Расписание) and busy times. The lawyer reads and saves with their own
// token (RLS, save_schedule checks AAL2); the booking page reads with the secret key (serverDb) only
// what it needs to compute free times — no names, no topics.
import { DbError } from './errors.js';
import { rpc } from './connection.js';

/** @param {any} t '10:00:00' → '10:00' */
const hm = (t) => String(t ?? '').slice(0, 5);

/**
 * @param {import('@supabase/supabase-js').SupabaseClient} sb
 * @returns {Promise<{ rules: { slotMinutes: number, breakMinutes: number, minHoursBefore: number, daysAhead: number },
 *   weekdays: { weekday: number, isOpen: boolean, hours: { starts: string, ends: string }[] }[],
 *   daysOff: { starts: string, ends: string, title: string }[] } | null>} null if settings are not loaded
 */
export async function getSchedule(sb) {
  const [settings, weekdays, hours, daysOff] = await Promise.all([
    sb.from('lawyer_settings').select('slot_minutes, break_minutes, min_hours_before, days_ahead').maybeSingle(),
    sb.from('schedule_weekdays').select('weekday, is_open').order('weekday'),
    sb.from('schedule_hours').select('weekday, starts, ends').order('starts'),
    sb.from('schedule_days_off').select('starts, ends, title').order('starts')
  ]);
  if (settings.error || weekdays.error || hours.error || daysOff.error) throw new DbError('UNAVAILABLE');
  if (!settings.data) return null;
  const s = settings.data;
  return {
    rules: { slotMinutes: s.slot_minutes, breakMinutes: s.break_minutes, minHoursBefore: s.min_hours_before, daysAhead: s.days_ahead },
    weekdays: [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({
      weekday,
      isOpen: Boolean(weekdays.data?.find((w) => w.weekday === weekday)?.is_open),
      hours: (hours.data ?? []).filter((h) => h.weekday === weekday).map((h) => ({ starts: hm(h.starts), ends: hm(h.ends) }))
    })),
    daysOff: (daysOff.data ?? []).map((d) => ({ starts: d.starts, ends: d.ends, title: d.title ?? '' }))
  };
}

/**
 * Times taken by consultations that are not cancelled or ended, between two moments.
 * @param {import('@supabase/supabase-js').SupabaseClient} sb
 * @param {Date} from
 * @param {Date} to
 * @param {string} [exceptId] a consultation being moved: its own time is not busy for it
 */
export async function busyTimes(sb, from, to, exceptId) {
  let q = sb.from('consultations').select('starts_at, blocked_until')
    .in('status', ['scheduled', 'waiting', 'live']).gt('blocked_until', from.toISOString()).lt('starts_at', to.toISOString());
  if (exceptId) q = q.neq('id', exceptId);
  const { data, error } = await q;
  if (error) throw new DbError('UNAVAILABLE');
  return (data ?? []).map((r) => ({ startsAt: r.starts_at, blockedUntil: r.blocked_until }));
}

/** Saves the whole schedule at once (database function save_schedule, AAL2). */
export const saveSchedule = (sb, schedule) => rpc(sb, 'save_schedule', { p: schedule });
