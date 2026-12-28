import { describe, expect, it } from 'vitest';
import { parseSchedule } from '../src/lib/server/cabinet/schedule-form.js';

const week = (over = {}) => [1, 2, 3, 4, 5, 6, 7].map((w) => ({ weekday: w, isOpen: w < 6, hours: w < 6 ? [{ starts: '10:00', ends: '13:00' }] : [], ...(over[w] ?? {}) }));
const base = (o = {}) => JSON.stringify({ rules: { slotMinutes: 60, breakMinutes: 30, minHoursBefore: 3, daysAhead: 14 }, weekdays: week(), daysOff: [], ...o });

describe('parseSchedule', () => {
  it('accepts a normal week and sorts intervals', () => {
    const r = parseSchedule(base({ weekdays: week({ 1: { hours: [{ starts: '15:00', ends: '18:00' }, { starts: '10:00', ends: '13:00' }] } }) }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.schedule.weekdays[0].hours[0].starts).toBe('10:00');
  });
  it('rejects broken JSON, wrong length and wrong break', () => {
    expect(parseSchedule('{').ok).toBe(false);
    expect(parseSchedule(base({ rules: { slotMinutes: 45, breakMinutes: 0, minHoursBefore: 3, daysAhead: 14 } })).ok).toBe(false);
    expect(parseSchedule(base({ rules: { slotMinutes: 60, breakMinutes: 20, minHoursBefore: 3, daysAhead: 14 } })).ok).toBe(false);
  });
  it('names the weekday with bad or overlapping hours', () => {
    expect(parseSchedule(base({ weekdays: week({ 2: { hours: [{ starts: '13:00', ends: '10:00' }] } }) }))).toMatchObject({ error: 'schedule.error.hours', weekday: 2 });
    expect(parseSchedule(base({ weekdays: week({ 3: { hours: [{ starts: '10:00', ends: '13:00' }, { starts: '12:00', ends: '14:00' }] } }) }))).toMatchObject({ error: 'schedule.error.overlap', weekday: 3 });
    expect(parseSchedule(base({ weekdays: week({ 4: { hours: [] } }) }))).toMatchObject({ error: 'schedule.error.noHours', weekday: 4 });
  });
  it('checks limits and days off', () => {
    expect(parseSchedule(base({ rules: { slotMinutes: 60, breakMinutes: 0, minHoursBefore: 999, daysAhead: 14 } }))).toMatchObject({ error: 'schedule.error.hoursBefore' });
    expect(parseSchedule(base({ rules: { slotMinutes: 60, breakMinutes: 0, minHoursBefore: 3, daysAhead: 0 } }))).toMatchObject({ error: 'schedule.error.daysAhead' });
    expect(parseSchedule(base({ daysOff: [{ starts: '2027-01-05', ends: '2027-01-01', title: '' }] }))).toMatchObject({ error: 'schedule.error.dayOff' });
    expect(parseSchedule(base({ daysOff: [{ starts: '2027-02-30', ends: '2027-02-30', title: '' }] }))).toMatchObject({ error: 'schedule.error.dayOff' });
  });
});
