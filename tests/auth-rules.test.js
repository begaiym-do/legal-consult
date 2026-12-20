// Rules shared by the screen and the server: password, WhatsApp number, messages of the login screens, cookie life.
import { describe, expect, it } from 'vitest';
import { checkPasswordRules, passwordOk } from '#lib/logic/password-rules.js';
import { normalizeWhatsapp } from '#lib/server/security/validate.js';
import { authMessage } from '#lib/components/shared/form-messages.js';
import { translate, translatePlural } from '#lib/i18n/translate.js';
import { setCookie } from '#lib/server/cookies.js';
import { findCookie } from '#config/cookies.js';
import { KEEP_COOKIE } from '#lib/server/auth/lawyer-auth.js';

const i18n = { t: (k, p) => translate('ru', k, p), tp: (k, n, p) => translatePlural('ru', k, n, p), lang: () => 'ru' };

describe('password rules', () => {
  it('needs length, letters and digits, and must not look like the e-mail', () => {
    expect(checkPasswordRules('short1')).toMatchObject({ length: false, mix: true });
    expect(checkPasswordRules('onlyletters')).toMatchObject({ length: true, mix: false });
    expect(passwordOk('Primer-2026', 'aigul@example.com')).toBe(true);
    expect(passwordOk('aigul2026x', 'aigul@example.com')).toBe(false);
    expect(passwordOk('Пароль2026', '')).toBe(true);
  });
});

describe('WhatsApp number', () => {
  it('accepts the usual ways of writing a Kyrgyz number', () => {
    for (const v of ['700 123 456', '+996 700 123 456', '996700123456', '0700123456']) {
      expect(normalizeWhatsapp(v), v).toBe('+996700123456');
    }
    for (const v of ['', '12345', '+7 912 345 67 89', null]) expect(normalizeWhatsapp(v), String(v)).toBeNull();
  });
});

describe('login messages', () => {
  it('wrong password tells how many tries are left, with the right word form', () => {
    expect(authMessage('WRONG_PASSWORD', { attemptsLeft: 4 }, i18n).text).toContain('4 попытки');
    expect(authMessage('WRONG_PASSWORD', { attemptsLeft: 1 }, i18n).text).toContain('1 попытка');
    expect(authMessage('WRONG_PASSWORD', { attemptsLeft: 0 }, i18n).text).toContain('0 попыток');
  });

  it('every code has a text, never a key or nothing', () => {
    for (const code of ['LOCKED', 'TOO_MANY', 'WRONG_CODE', 'WRONG_CODE_FORMAT', 'CODE_EXPIRED', 'TOO_OFTEN', 'LINK_INVALID',
      'STEP_EXPIRED', 'MAIL', 'FIELDS', 'TOO_MANY_CODES', 'LAST_DEVICE', 'TOO_MANY_DEVICES', 'ENROLL_FAILED', 'SOMETHING_NEW']) {
      for (const ctx of ['login', 'code', 'room', 'lawyer']) {
        const m = authMessage(code, { until: '2026-12-20T10:15:00Z', max: 10 }, i18n, ctx);
        expect(m?.text, `${code}/${ctx}`).toBeTruthy();
        expect(m.text, `${code}/${ctx}`).not.toMatch(/^[a-z]+\.[\w.]+$/);
        expect(m.text, `${code}/${ctx}`).not.toMatch(/\{\w+\}/);
      }
    }
    expect(authMessage(undefined, {}, i18n)).toBeNull();
  });
});

describe('cookie life', () => {
  const jar = () => { const set = []; return { set, cookies: { set: (n, v, o) => set.push({ n, v, o }) } }; };

  it('the lawyer «keep this device» cookie is registered and never lives longer than the registry says', () => {
    const entry = findCookie(KEEP_COOKIE);
    expect(entry?.httpOnly).toBe(true);
    const a = jar();
    setCookie(a.cookies, KEEP_COOKIE, '1', { maxAge: 10 ** 9 });
    expect(a.set[0].o.maxAge).toBe(entry.maxAgeSeconds);
    const b = jar();
    setCookie(b.cookies, KEEP_COOKIE, '1', { session: true });
    expect(b.set[0].o.maxAge).toBeUndefined();
    const c = jar();
    setCookie(c.cookies, KEEP_COOKIE, '', { maxAge: 0, session: true });
    expect(c.set[0].o.maxAge).toBe(0);
  });

  it('an unregistered cookie is refused', () => {
    expect(() => setCookie(jar().cookies, 'tracker', '1')).toThrow(/not in src\/config\/cookies.js/);
  });
});
