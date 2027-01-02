// Stage 11 (sketch G): «Изменить почту» / «Изменить пароль». Off by default (the page answers 404 and «Мои данные»
// shows no e-mail). On: the current password is checked and counted like a login try, the code goes by letter
// (to the new e-mail for an e-mail change), and the step token works only for the same client.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import features from '#config/features.js';

const db = vi.hoisted(() => ({ account: null, started: [], finished: [], results: [], letters: [] }));
vi.mock('#lib/server/db/client-access.js', () => ({
  accountOf: vi.fn(async () => db.account),
  loginResult: vi.fn(async (id, ok) => {
    db.results.push(ok);
    if (!ok) { const { DbError } = await import('#lib/server/db/errors.js'); throw new DbError('WRONG_PASSWORD', { attemptsLeft: 4 }); }
    return { ok: true };
  }),
  startAccountChange: vi.fn(async (id, kind, value) => {
    db.started.push([kind, value]);
    return { ok: true, code: '123456', sendTo: kind === 'email' ? value : db.account.email };
  }),
  finishAccountChange: vi.fn(async (id, kind, code, keep) => {
    db.finished.push([kind, code, keep]);
    return { ok: true, oldEmail: 'aigul@example.com', newEmail: 'new@example.com' };
  })
}));
vi.mock('#lib/server/email.js', () => ({
  MailError: class extends Error {},
  sendLetter: vi.fn(async (l) => { db.letters.push(l); })
}));
vi.mock('#lib/server/security/rate-limit.js', () => ({ hitRateLimit: async () => ({ allowed: true, remaining: 4 }) }));

const { hashPassword } = await import('#lib/server/auth/password.js');
const { finishChange, readChange, signChange, startChange } = await import('#lib/server/auth/account-change.js');
const route = await import('../src/routes/(entry)/account/change/[kind]/+page.server.js');

const me = { clientId: 'me', name: 'Айгуль', lang: 'ru' };

beforeEach(async () => {
  Object.assign(db, { started: [], finished: [], results: [], letters: [] });
  db.account = { email: 'aigul@example.com', passwordHash: await hashPassword('Parol2026'), lockedUntil: null };
});

describe('changing the e-mail or the password', () => {
  it('is off by default: the page answers 404', async () => {
    expect(features.accountChanges).toBe(false);
    const event = { params: { kind: 'email' }, locals: { client: { kind: 'account', clientId: 'me', name: 'A' } }, url: new URL('https://x/account/change/email') };
    await expect(route.load(/** @type {any} */ (event))).rejects.toMatchObject({ status: 404 });
  });

  it('a wrong current password counts like a login try and changes nothing', async () => {
    const r = await startChange({ ...me, kind: 'email', current: 'wrong', value: 'new@example.com' });
    expect(r).toMatchObject({ ok: false, error: 'WRONG_PASSWORD', fields: { current: 'change.error.wrongPassword' } });
    expect(db.results).toEqual([false]);
    expect(db.started).toEqual([]);
  });

  it('the code for a new e-mail goes to the new e-mail; the same e-mail is refused', async () => {
    expect(await startChange({ ...me, kind: 'email', current: 'Parol2026', value: 'AIGUL@example.com' }))
      .toMatchObject({ ok: false, fields: { value: 'change.error.sameEmail' } });
    const r = await startChange({ ...me, kind: 'email', current: 'Parol2026', value: 'new@example.com' });
    expect(r).toEqual({ ok: true, sentTo: 'ne•••@example.com' });
    expect(db.letters.at(-1)).toMatchObject({ to: 'new@example.com', kind: 'emailChangeCode', layout: 'code' });
  });

  it('a new password follows the rules, is kept only as a hash, and the code goes to the current e-mail', async () => {
    expect(await startChange({ ...me, kind: 'password', current: 'Parol2026', value: 'short', repeat: 'short' }))
      .toMatchObject({ ok: false, fields: { value: 'auth.error.passwordRules' } });
    expect(await startChange({ ...me, kind: 'password', current: 'Parol2026', value: 'Novyi2027x', repeat: 'Novyi2027' }))
      .toMatchObject({ ok: false, fields: { repeat: 'auth.error.passwordsDiffer' } });
    await startChange({ ...me, kind: 'password', current: 'Parol2026', value: 'Novyi2027x', repeat: 'Novyi2027x' });
    expect(db.started.at(-1)?.[1]).toMatch(/^scrypt\$/);
    expect(JSON.stringify(db.started)).not.toContain('Novyi2027x');
    expect(db.letters.at(-1)).toMatchObject({ to: 'aigul@example.com', kind: 'passwordChangeCode' });
  });

  it('the right code finishes; a new e-mail sends «Почта изменена» to the old one; this session is kept', async () => {
    expect(await finishChange({ ...me, kind: 'email', code: '12', keepTokenHash: null, origin: 'https://x' }))
      .toEqual({ ok: false, error: 'WRONG_CODE_FORMAT' });
    expect(await finishChange({ ...me, kind: 'email', code: '123456', keepTokenHash: '\\xab', origin: 'https://x' })).toEqual({ ok: true });
    expect(db.finished.at(-1)).toEqual(['email', '123456', '\\xab']);
    expect(db.letters.at(-1)).toMatchObject({ to: 'aigul@example.com', kind: 'emailChanged', layout: 'link' });
  });

  it('the step token works only for the same client and the same kind', () => {
    const token = signChange('email', 'me', 'ne•••@example.com');
    expect(readChange('email', token, 'me')?.sentTo).toBe('ne•••@example.com');
    expect(readChange('email', token, 'other')).toBeNull();
    expect(readChange('password', token, 'me')).toBeNull();
  });
});
