// Request limits: fixed windows; every limit in config has sane numbers.
import { describe, expect, it } from 'vitest';
import { rateLimits } from '../src/config/security.js';
import { hitInMemory } from '../src/lib/server/security/rate-limit.js';

describe('rate limit', () => {
  it('allows max hits per window, then refuses until the next window', () => {
    const t = Date.UTC(2026, 11, 10, 10, 0, 5);
    expect(hitInMemory('k1', 2, 60, t).allowed).toBe(true);
    expect(hitInMemory('k1', 2, 60, t).allowed).toBe(true);
    expect(hitInMemory('k1', 2, 60, t)).toMatchObject({ allowed: false, remaining: 0 });
    expect(hitInMemory('k1', 2, 60, t + 60_000).allowed).toBe(true);
  });

  it('limits in config are positive whole numbers', () => {
    for (const [name, l] of Object.entries(rateLimits)) {
      expect(Number.isInteger(l.max) && l.max > 0, name).toBe(true);
      expect(Number.isInteger(l.seconds) && l.seconds > 0, name).toBe(true);
    }
  });
});
