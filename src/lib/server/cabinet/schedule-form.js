// Settings → Расписание: checks the schedule the lawyer sends (one JSON field built by the page).
// Error codes are i18n keys «schedule.error.*». The database checks again (save_schedule).
import { z } from 'zod';
import business from '#config/business.js';

const c = business.scheduleChoices;
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((d) => !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d));

const schema = z.object({
  rules: z.object({
    slotMinutes: z.number().int().refine((n) => business.durations.includes(n)),
    breakMinutes: z.number().int().refine((n) => n === 0 || c.breaks.includes(n)),
    minHoursBefore: z.number().int().min(0).max(c.maxHoursBefore),
    daysAhead: z.number().int().min(1).max(c.maxDaysAhead)
  }),
  weekdays: z.array(z.object({
    weekday: z.number().int().min(1).max(7),
    isOpen: z.boolean(),
    hours: z.array(z.object({ starts: time, ends: time })).max(c.maxIntervalsPerDay)
  })).length(7),
  daysOff: z.array(z.object({ starts: date, ends: date, title: z.string().trim().max(80) })).max(100)
});

/**
 * @param {string} raw JSON from the form
 * @returns {{ ok: true, schedule: z.infer<typeof schema> } | { ok: false, error: string, weekday?: number }}
 */
export function parseSchedule(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'schedule.error.invalid' };
  }
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const path = parsed.error.issues[0]?.path ?? [];
    if (path[0] === 'rules' && path[1] === 'minHoursBefore') return { ok: false, error: 'schedule.error.hoursBefore' };
    if (path[0] === 'rules' && path[1] === 'daysAhead') return { ok: false, error: 'schedule.error.daysAhead' };
    if (path[0] === 'daysOff') return { ok: false, error: 'schedule.error.dayOff' };
    if (path[0] === 'weekdays') return { ok: false, error: 'schedule.error.hours', weekday: data?.weekdays?.[Number(path[1])]?.weekday };
    return { ok: false, error: 'schedule.error.invalid' };
  }
  const s = parsed.data;
  if (new Set(s.weekdays.map((w) => w.weekday)).size !== 7) return { ok: false, error: 'schedule.error.invalid' };
  for (const w of s.weekdays) {
    const sorted = [...w.hours].sort((a, b) => a.starts.localeCompare(b.starts));
    for (let i = 0; i < sorted.length; i += 1) {
      if (sorted[i].ends <= sorted[i].starts) return { ok: false, error: 'schedule.error.hours', weekday: w.weekday };
      if (i && sorted[i].starts < sorted[i - 1].ends) return { ok: false, error: 'schedule.error.overlap', weekday: w.weekday };
    }
    if (w.isOpen && !w.hours.length) return { ok: false, error: 'schedule.error.noHours', weekday: w.weekday };
    w.hours = sorted;
  }
  for (const d of s.daysOff) if (d.ends < d.starts) return { ok: false, error: 'schedule.error.dayOff' };
  s.daysOff.sort((a, b) => a.starts.localeCompare(b.starts));
  return { ok: true, schedule: s };
}
