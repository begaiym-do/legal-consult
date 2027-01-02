// The lawyer opens the receipt from the letter, logs in, and lands on that receipt — never on another site.
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/lib/server/auth/lawyer-auth.js', async (orig) => ({
  ...(await orig()),
  lawyerAuthConfigured: () => true,
  lawyerPasswordStep: async () => ({ ok: true, next: '/cabinet/login/verify' })
}));
vi.mock('../src/lib/server/auth/step-up.js', () => ({ confirmWithCode: async () => ({ ok: true }) }));

const { afterLogin, safeCabinetReturn, stepUrl } = await import('../src/lib/server/auth/cabinet-return.js');
const login = await import('../src/routes/cabinet/(entry)/login/+page.server.js');
const verify = await import('../src/routes/cabinet/(entry)/login/verify/+page.server.js');

const LETTER = '/cabinet/payments?p=5f1d2c3b-1111-4222-8333-444455556666&confirm=1';
const form = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };

describe('return after the lawyer login', () => {
  it('keeps cabinet pages and refuses everything else', () => {
    expect(safeCabinetReturn(LETTER)).toBe(LETTER);
    expect(safeCabinetReturn('/cabinet/payments')).toBe('/cabinet/payments');
    for (const bad of ['https://evil.test/cabinet', '//evil.test', '/cabinet//evil.test', '/cabinet/../pay', '/cabinet/login/verify',
      '/cabinet/logout', '/pay/x', '/cabinet?x=<script>', '/cabinet', '', null, `/cabinet/${'a'.repeat(400)}`]) {
      expect(safeCabinetReturn(bad)).toBeNull();
    }
  });
  it('builds the next step address with «remember» and the return page', () => {
    expect(stepUrl('/cabinet/login')).toBe('/cabinet/login');
    expect(stepUrl('/cabinet/login/verify', { keep: true, next: LETTER })).toBe(`/cabinet/login/verify?keep=1&next=${encodeURIComponent(LETTER)}`);
    expect(stepUrl('/cabinet/login', { next: 'https://evil.test' })).toBe('/cabinet/login');
    expect(afterLogin(new URL(`https://x.test/cabinet/login/verify?next=${encodeURIComponent(LETTER)}`))).toBe(LETTER);
    expect(afterLogin(new URL('https://x.test/cabinet/login/verify?next=https%3A%2F%2Fevil.test'))).toBe('/cabinet');
  });
  it('password step → code step → the receipt from the letter', async () => {
    const url = new URL(`https://x.test/cabinet/login?next=${encodeURIComponent(LETTER)}`);
    const request = { formData: async () => form({ email: 'a@b.kg', password: 'secret-pass', remember: 'on' }) };
    const step1 = await login.actions.default(/** @type {any} */ ({ request, locals: { supabase: {} }, url })).catch((r) => r);
    expect(step1).toMatchObject({ status: 303, location: `/cabinet/login/verify?keep=1&next=${encodeURIComponent(LETTER)}` });

    const verifyUrl = new URL(`https://x.test${step1.location}`);
    const event = {
      request: { formData: async () => form({ code: '123456', keep: 'on' }) }, url: verifyUrl,
      locals: { supabase: {}, lawyer: { id: 'l1', aal: 'aal1', hasFactor: true } }, cookies: { set() {}, delete() {} }
    };
    const step2 = await verify.actions.default(/** @type {any} */ (event)).catch((r) => r);
    expect(step2).toMatchObject({ status: 303, location: LETTER });
  });
});
