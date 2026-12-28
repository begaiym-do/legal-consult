import { describe, expect, it } from 'vitest';
import { parseBooking } from '../src/lib/server/booking/booking-form.js';

const free = ['2026-12-24T04:00:00.000Z'];
const good = { problem: 'Уволили без расчёта', name: 'Айгуль', whatsapp: '555 123 456', startsAt: '2026-12-24T04:00:00.000Z' };

describe('parseBooking', () => {
  it('accepts a free time and normalizes the phone', () => {
    const r = parseBooking(good, free);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.booking.whatsapp).toBe('+996555123456');
  });
  it('rejects empty and too long problem, empty name, bad phone', () => {
    const r = parseBooking({ ...good, problem: 'x'.repeat(301), name: ' ', whatsapp: '12' }, free);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fields).toEqual({ problem: 'db.error.PROBLEM_TOO_LONG', name: 'auth.error.nameRequired', whatsapp: 'auth.error.whatsapp' });
    const e = parseBooking({ ...good, problem: '  ' }, free);
    expect(!e.ok && e.fields.problem).toBe('db.error.PROBLEM_REQUIRED');
  });
  it('rejects a time that is not offered now', () => {
    expect(parseBooking({ ...good, startsAt: '2026-12-24T05:00:00.000Z' }, free)).toMatchObject({ ok: false, error: 'SLOT_TAKEN' });
    expect(parseBooking({ ...good, startsAt: 'nonsense' }, free)).toMatchObject({ ok: false, error: 'SLOT_TAKEN' });
  });
});
