// Free booking times (spec 3.1, step 3). Pure: gets the lawyer's schedule, busy consultations and «now»,
// returns days with start times. Time is Bishkek (business.timeZone). The database checks the chosen time again.
import business from '#config/business.js';
import { siteTimeToDate, zoneOffsetMinutes } from './site-time.js';

/**
 * @typedef {{ weekday: number, isOpen: boolean, hours: { starts: string, ends: string }[] }} WeekdayHours
 * @typedef {{ starts: string, ends: string }} DayOff  dates YYYY-MM-DD, inclusive
 * @typedef {{ slotMinutes: number, breakMinutes: number, minHoursBefore: number, daysAhead: number }} Rules
 * @typedef {{ startsAt: string | Date, blockedUntil: string | Date }} Busy
 */

const MIN = 60000;
const toMinutes = (hhmm) => {
  const [h, m] = String(hhmm).slice(0, 5).split(':').map(Number);
  return h * 60 + m;
};
const pad = (n) => String(n).padStart(2, '0');
const hhmm = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/** Local calendar date (YYYY-MM-DD) and ISO weekday (1 = Monday) of a moment in the site zone. */
export function localDay(at, timeZone = business.timeZone) {
  const local = new Date(at.getTime() + zoneOffsetMinutes(at, timeZone) * MIN);
  return { date: local.toISOString().slice(0, 10), weekday: ((local.getUTCDay() + 6) % 7) + 1 };
}

/** Start times of one working interval: from its start, every slot + break, the slot must end inside it. */
export function intervalStarts(starts, ends, slotMinutes, breakMinutes) {
  const out = [];
  const end = toMinutes(ends);
  for (let t = toMinutes(starts); t + slotMinutes <= end; t += slotMinutes + breakMinutes) out.push(t);
  return out;
}

/**
 * @param {{ weekdays: WeekdayHours[], daysOff: DayOff[], rules: Rules, busy: Busy[], now?: Date,
 *   includeTaken?: boolean, timeZone?: string }} input
 * @returns {{ date: string, weekday: number, slots: { time: string, startsAt: string, taken: boolean }[] }[]}
 *   includeTaken: keep taken times marked (lawyer's preview); otherwise only free times.
 */
export function availableSlots({ weekdays, daysOff, rules, busy, now = new Date(), includeTaken = false, timeZone = business.timeZone }) {
  const earliest = now.getTime() + rules.minHoursBefore * 3600 * 1000;
  const latest = now.getTime() + rules.daysAhead * 24 * 3600 * 1000;
  const busyRanges = busy.map((b) => [new Date(b.startsAt).getTime(), new Date(b.blockedUntil).getTime()]);
  const byDay = new Map(weekdays.map((w) => [w.weekday, w]));
  const isOff = (date) => daysOff.some((d) => date >= d.starts && date <= d.ends);
  const days = [];
  const first = localDay(now, timeZone);
  for (let i = 0; i <= rules.daysAhead; i += 1) {
    const base = siteTimeToDate(first.date, '12:00', timeZone);
    if (!base) break;
    const { date, weekday } = localDay(new Date(base.getTime() + i * 24 * 3600 * 1000), timeZone);
    const day = byDay.get(weekday);
    if (!day?.isOpen || isOff(date)) continue;
    const slots = [];
    const starts = day.hours.flatMap((h) => intervalStarts(h.starts, h.ends, rules.slotMinutes, rules.breakMinutes));
    for (const m of [...new Set(starts)].sort((a, b) => a - b)) {
      const at = siteTimeToDate(date, hhmm(m), timeZone);
      if (!at) continue;
      const start = at.getTime();
      if (start < earliest || start > latest) continue;
      const blockEnd = start + (rules.slotMinutes + rules.breakMinutes) * MIN;
      const taken = busyRanges.some(([s, e]) => start < e && s < blockEnd);
      if (taken && !includeTaken) continue;
      slots.push({ time: hhmm(m), startsAt: at.toISOString(), taken });
    }
    if (slots.length) days.push({ date, weekday, slots });
  }
  return days;
}
