// Client passwords: scrypt hash, never the password itself; wrong password and broken hash → false.
import { describe, expect, it } from 'vitest';
import { hashPassword, needsRehash, verifyPassword } from '../src/lib/server/auth/password.js';

describe('client password', () => {
  it('hashes with a random salt and verifies', async () => {
    const a = await hashPassword('Primer-2026');
    const b = await hashPassword('Primer-2026');
    expect(a).toMatch(/^scrypt\$15\$8\$1\$/);
    expect(a).not.toBe(b);
    expect(a).not.toContain('Primer-2026');
    expect(await verifyPassword('Primer-2026', a)).toBe(true);
    expect(await verifyPassword('primer-2026', a)).toBe(false);
  });

  it('refuses a broken or foreign hash', async () => {
    expect(await verifyPassword('x', 'bcrypt$whatever')).toBe(false);
    expect(await verifyPassword('x', '')).toBe(false);
  });

  it('the test client in seed.sql has a working hash', async () => {
    const fs = await import('node:fs');
    const seed = fs.readFileSync(new URL('../supabase/seed.sql', import.meta.url), 'utf8');
    const hash = seed.match(/'(scrypt\$[^']+)'/)[1];
    expect(await verifyPassword('Primer-2026', hash)).toBe(true);
    expect(needsRehash(hash)).toBe(false);
  });
});
