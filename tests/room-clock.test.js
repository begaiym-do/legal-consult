import { describe, expect, it } from 'vitest';
import { costFor, fullMinutes } from '../src/lib/logic/pricing.js';
import { clockOffset, elapsedMs, formatClock, minutesLeft, progress } from '../src/lib/logic/room-clock.js';

describe('pricing', () => {
  it('pays only full minutes: 47:59 = 47 minutes = 4 700 som (check 13)', () => {
    const ms = (47 * 60 + 59) * 1000;
    expect(fullMinutes(ms)).toBe(47);
    expect(costFor(ms, 100)).toBe(4700);
  });
  it('less than a minute costs nothing; bad input is zero', () => {
    expect(costFor(59_999, 100)).toBe(0);
    expect(costFor(-5, 100)).toBe(0);
    expect(costFor(Number.NaN, 100)).toBe(0);
  });
});

describe('room clock', () => {
  const start = '2026-12-25T12:00:00.000Z';
  it('counts by the server clock even if the phone clock is wrong', () => {
    const device = Date.parse('2026-12-25T11:00:00.000Z'); // phone is an hour behind
    const offset = clockOffset('2026-12-25T12:10:00.000Z', device);
    expect(elapsedMs(start, null, offset, device)).toBe(10 * 60000);
  });
  it('stops at the end and never goes below zero', () => {
    expect(elapsedMs(start, '2026-12-25T12:58:30.000Z')).toBe(58.5 * 60000);
    expect(elapsedMs(start, null, 0, Date.parse(start) - 5000)).toBe(0);
    expect(elapsedMs(null)).toBe(0);
  });
  it('formats as in the mockup', () => {
    expect(formatClock((24 * 60 + 15) * 1000)).toBe('24:15');
    expect(formatClock(5000)).toBe('00:05');
    expect(formatClock(60 * 60000)).toBe('60:00');
    expect(formatClock((62 * 60 + 5) * 1000)).toBe('62:05');
  });
  it('progress and minutes left', () => {
    expect(progress(24 * 60000, 60)).toBeCloseTo(0.4);
    expect(progress(90 * 60000, 60)).toBe(1);
    expect(minutesLeft(25 * 60000 + 10, 60)).toBe(35);
    expect(minutesLeft(70 * 60000, 60)).toBe(0);
  });
});
