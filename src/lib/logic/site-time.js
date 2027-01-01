// Date and time typed by the lawyer are Bishkek time (config/business.js timeZone). Pure functions, tested.
import business from '#config/business.js';

/** Offset of the site time zone from UTC at a moment, in minutes (Bishkek: +360). */
export function zoneOffsetMinutes(at, timeZone = business.timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(at).map((p) => [p.type, p.value])
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  return Math.round((asUtc - Math.floor(at.getTime() / 1000) * 1000) / 60000);
}

/**
 * «2026-10-25» + «15:00» in the site time zone → the moment (Date), or null if the date or time is not real.
 * @param {string} date YYYY-MM-DD
 * @param {string} time HH:MM
 */
export function siteTimeToDate(date, time, timeZone = business.timeZone) {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date ?? ''));
  const t = /^(\d{2}):(\d{2})$/.exec(String(time ?? ''));
  if (!d || !t) return null;
  const [y, mo, da, h, mi] = [+d[1], +d[2], +d[3], +t[1], +t[2]];
  if (h > 23 || mi > 59) return null;
  const guess = Date.UTC(y, mo - 1, da, h, mi);
  const check = new Date(guess);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== da) return null;
  // Two passes are enough for any zone with a whole-day-stable offset.
  let at = new Date(guess - zoneOffsetMinutes(new Date(guess), timeZone) * 60000);
  at = new Date(guess - zoneOffsetMinutes(at, timeZone) * 60000);
  return at;
}

/** Start and end of the site's calendar week (Monday 00:00 → next Monday) around a moment. */
export function siteWeek(at, timeZone = business.timeZone) {
  const local = new Date(at.getTime() + zoneOffsetMinutes(at, timeZone) * 60000);
  const day = (local.getUTCDay() + 6) % 7;
  const monday = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - day));
  const iso = (x) => x.toISOString().slice(0, 10);
  const next = new Date(monday.getTime() + 7 * 86400000);
  return { from: siteTimeToDate(iso(monday), '00:00', timeZone), to: siteTimeToDate(iso(next), '00:00', timeZone) };
}

/** The calendar day of a moment in the site time zone, «2026-12-07». */
export function siteDay(at, timeZone = business.timeZone) {
  return new Date(at.getTime() + zoneOffsetMinutes(at, timeZone) * 60000).toISOString().slice(0, 10);
}
