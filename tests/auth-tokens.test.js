// Sealed tokens (pending login step, reset e-mail): readable only by the server, for one purpose, until they expire.
import { describe, expect, it } from 'vitest';
import { openToken, randomToken, sealToken, tokenHash } from '../src/lib/server/auth/tokens.js';

describe('sealed tokens', () => {
  const now = Date.UTC(2026, 11, 20, 10, 0, 0);

  it('open with the same purpose before they expire', () => {
    const t = sealToken('reset-email', { e: 'aigul@example.com' }, 60, now);
    expect(t).not.toContain('aigul');
    expect(openToken('reset-email', t, now + 59_000)).toMatchObject({ e: 'aigul@example.com' });
    expect(openToken('reset-email', t, now + 61_000)).toBeNull();
  });

  it('refuse another purpose, a changed token and rubbish', () => {
    const t = sealToken('pending-login', { a: 1 }, 60, now);
    expect(openToken('lawyer-reset-email', t, now)).toBeNull();
    const raw = Buffer.from(t, 'base64url');
    raw[raw.length - 1] ^= 1;
    expect(openToken('pending-login', raw.toString('base64url'), now)).toBeNull();
    expect(openToken('pending-login', 'abc', now)).toBeNull();
    expect(openToken('pending-login', null, now)).toBeNull();
    expect(openToken('pending-login', 'x'.repeat(3000), now)).toBeNull();
  });

  it('random tokens differ; the database gets only their SHA-256', () => {
    const a = randomToken();
    expect(a).not.toBe(randomToken());
    expect(Buffer.from(a, 'base64url')).toHaveLength(32);
    expect(tokenHash(a)).toMatch(/^\\x[0-9a-f]{64}$/);
    expect(tokenHash(a)).not.toContain(a);
  });
});
