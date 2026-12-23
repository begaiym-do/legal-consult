// «Сегодня 2 консультации, на этой неделе — 5» (CabinetMain greeting). Pure, tested.
import { relativeDay } from './format.js';
import { siteWeek } from './site-time.js';

/**
 * @param {{ startsAt: string | Date }[]} upcoming not yet ended consultations
 * @param {Date} [now]
 */
export function consultationSummary(upcoming, now = new Date()) {
  const week = siteWeek(now);
  let today = 0;
  let inWeek = 0;
  for (const c of upcoming) {
    const at = new Date(c.startsAt);
    if (relativeDay(at, now) === 'today') today += 1;
    if (week.from && week.to && at >= week.from && at < week.to) inWeek += 1;
  }
  return { today, week: inWeek };
}
