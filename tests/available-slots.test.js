// Free booking times (logic/available-slots.js): schedule, break, limits, days off, busy times.
import { describe, expect, it } from 'vitest';
import { availableSlots, intervalStarts, localDay } from '#lib/logic/available-slots.js';

const rules = { slotMinutes: 60, breakMinutes: 30, minHoursBefore: 3, daysAhead: 14 };
const week = [
  { weekday: 1, isOpen: true, hours: [{ starts: '10:00', ends: '13:00' }, { starts: '15:00', ends: '18:00' }] },
  { weekday: 2, isOpen: true, hours: [{ starts: '14:00', ends: '18:00' }] },
  { weekday: 7, isOpen: false, hours: [{ starts: '10:00', ends: '13:00' }] }
];
// Sunday 2026-12-20, 09:00 Bishkek
const now = new Date('2026-12-20T03:00:00Z');
const times = (days, date) => days.find((d) => d.date === date)?.slots.map((s) => s.time);

describe('available slots', () => {
  it('steps by length + break inside each interval, as in the mockup', () => {
    expect(intervalStarts('10:00', '13:00', 60, 30)).toEqual([600, 690]);
    expect(intervalStarts('14:00', '18:00', 60, 30)).toEqual([840, 930, 1020]);
    const days = availableSlots({ weekdays: week, daysOff: [], rules, busy: [], now });
    expect(times(days, '2026-12-21')).toEqual(['10:00', '11:30', '15:00', '16:30']);
    expect(times(days, '2026-12-22')).toEqual(['14:00', '15:30', '17:00']);
    expect(days[0].slots[0].startsAt).toBe('2026-12-21T04:00:00.000Z');
  });
  it('closed weekdays and days off give no times', () => {
    const days = availableSlots({ weekdays: week, daysOff: [{ starts: '2026-12-22', ends: '2026-12-22' }], rules, busy: [], now });
    expect(times(days, '2026-12-20')).toBeUndefined();
    expect(times(days, '2026-12-22')).toBeUndefined();
    expect(days.every((d) => d.weekday !== 7)).toBe(true);
  });
  it('respects «not later than N hours» and «N days ahead»', () => {
    const mondayMorning = new Date('2026-12-21T05:00:00Z'); // 11:00 Bishkek
    const days = availableSlots({ weekdays: week, daysOff: [], rules, busy: [], now: mondayMorning });
    expect(times(days, '2026-12-21')).toEqual(['15:00', '16:30']);
    const short = availableSlots({ weekdays: week, daysOff: [], rules: { ...rules, daysAhead: 2 }, busy: [], now });
    expect(short.map((d) => d.date)).toEqual(['2026-12-21']); // Tuesday 14:00 is after Sunday 09:00 + 2 days, as the database counts
  });
  it('hides times overlapping consultations, also ones the lawyer made by hand', () => {
    const busy = [{ startsAt: '2026-12-21T10:30:00Z', blockedUntil: '2026-12-21T12:00:00Z' }]; // 16:30–18:00
    const manual = [{ startsAt: '2026-12-21T05:00:00Z', blockedUntil: '2026-12-21T05:20:00Z' }]; // 11:00–11:20
    const days = availableSlots({ weekdays: week, daysOff: [], rules, busy: [...busy, ...manual], now });
    expect(times(days, '2026-12-21')).toEqual(['11:30', '15:00']); // 10:00 + break would run into 11:00
    const preview = availableSlots({ weekdays: week, daysOff: [], rules, busy, now, includeTaken: true });
    expect(preview[0].slots.find((s) => s.time === '16:30')?.taken).toBe(true);
  });
  it('local day and weekday follow Bishkek, not UTC', () => {
    expect(localDay(new Date('2026-12-20T19:00:00Z'))).toEqual({ date: '2026-12-21', weekday: 1 });
  });
});

import { formatPhone } from '../src/lib/logic/format.js';
describe('formatPhone', () => {
  it('groups a Kyrgyz number and leaves others', () => {
    expect(formatPhone('+996555123456')).toBe('+996 555 123 456');
    expect(formatPhone('12')).toBe('12');
  });
});
