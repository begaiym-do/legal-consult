// Lawyer login (spec 3.7): password → code from Google Authenticator; devices; repeated code. Supabase is faked.
import { describe, expect, it } from 'vitest';
import { isPublicCabinetPath, lawyerPasswordStep, lawyerState, nextLawyerStep } from '../src/lib/server/auth/lawyer-auth.js';
import { MAX_DEVICES, confirmEnroll, devices, pendingEnroll, removeDevice, startEnroll, verifyAnyDevice } from '../src/lib/server/auth/two-factor.js';
import { confirmWithCode } from '../src/lib/server/auth/step-up.js';
import { fakeSupabase } from './helpers/fake-supabase.js';

let n = 0;
const unique = () => `lawyer${++n}-${Date.now()}@example.com`;

describe('cabinet paths and steps', () => {
  it('only login, reset and logout are open without the code', () => {
    for (const p of ['/cabinet/login', '/cabinet/login/verify', '/cabinet/login/setup', '/cabinet/reset-password', '/cabinet/logout']) {
      expect(isPublicCabinetPath(p), p).toBe(true);
    }
    for (const p of ['/cabinet', '/cabinet/settings/security', '/cabinet/loginx', '/cabinet/payments']) {
      expect(isPublicCabinetPath(p), p).toBe(false);
    }
  });

  it('sends to the right step', () => {
    expect(nextLawyerStep(null)).toBe('/cabinet/login');
    expect(nextLawyerStep({ aal: 'aal1', hasFactor: false })).toBe('/cabinet/login/setup');
    expect(nextLawyerStep({ aal: 'aal1', hasFactor: true })).toBe('/cabinet/login/verify');
    expect(nextLawyerStep({ aal: 'aal2', hasFactor: true })).toBeNull();
  });
});

describe('lawyer password step', () => {
  it('wrong password and «not the lawyer» give the same answer', async () => {
    const email = unique();
    const sb = fakeSupabase({ email });
    expect(await lawyerPasswordStep(sb, { email, password: 'nope' })).toEqual({ ok: false, error: 'WRONG_PASSWORD' });
    const client = fakeSupabase({ email: unique(), role: 'client' });
    const r = await lawyerPasswordStep(client, { email: 'x' + email, password: 'Secret-2026' });
    expect(r).toEqual({ ok: false, error: 'WRONG_PASSWORD' });
  });

  it('a signed-in non-lawyer is signed out again', async () => {
    const email = unique();
    const sb = fakeSupabase({ email, role: 'client' });
    expect(await lawyerPasswordStep(sb, { email, password: 'Secret-2026' })).toEqual({ ok: false, error: 'WRONG_PASSWORD' });
    expect(sb.state.signOuts).toEqual(['local']);
    expect(await lawyerState(sb)).toBeNull();
  });

  it('first login goes to the setup, later ones to the code', async () => {
    const a = unique();
    expect(await lawyerPasswordStep(fakeSupabase({ email: a }), { email: a, password: 'Secret-2026' })).toEqual({ ok: true, next: '/cabinet/login/setup' });
    const b = unique();
    const sb = fakeSupabase({ email: b, devices: [{ name: 'Phone', code: '123456' }] });
    expect(await lawyerPasswordStep(sb, { email: b, password: 'Secret-2026' })).toEqual({ ok: true, next: '/cabinet/login/verify' });
  });

  it('pauses after 5 tries for one e-mail', async () => {
    const email = unique();
    const sb = fakeSupabase({ email });
    for (let i = 0; i < 5; i++) await lawyerPasswordStep(sb, { email, password: 'nope' });
    const r = await lawyerPasswordStep(sb, { email, password: 'Secret-2026' });
    expect(r.ok).toBe(false);
    expect(r.error).toBe('LOCKED');
  });
});

describe('Google Authenticator devices', () => {
  it('a code from any linked device opens the cabinet (AAL2)', async () => {
    const sb = fakeSupabase({ devices: [{ name: 'Main', code: '111111' }, { name: 'Spare', code: '222333' }] });
    await sb.auth.signInWithPassword({ email: 'lawyer@example.com', password: 'Secret-2026' });
    expect(await verifyAnyDevice(sb, '000000', unique())).toEqual({ ok: false, error: 'WRONG_CODE' });
    expect(await verifyAnyDevice(sb, '222333', unique())).toEqual({ ok: true });
    expect(await lawyerState(sb)).toMatchObject({ aal: 'aal2', hasFactor: true });
  });

  it('limits code tries', async () => {
    const sb = fakeSupabase({ devices: [{ name: 'Main', code: '111111' }] });
    const who = unique();
    for (let i = 0; i < 5; i++) await verifyAnyDevice(sb, '000000', who);
    const r = await verifyAnyDevice(sb, '111111', who);
    expect(r.ok).toBe(false);
    expect(r.error).toBe('TOO_MANY_CODES');
  });

  it('a fresh code is needed in the right format', async () => {
    const sb = fakeSupabase({ devices: [{ name: 'Main', code: '111111' }] });
    expect(await confirmWithCode(sb, '12ab56', unique())).toEqual({ ok: false, error: 'WRONG_CODE_FORMAT' });
    expect(await confirmWithCode(sb, ' 111111 ', unique())).toEqual({ ok: true });
  });

  it('adding a device: old unfinished attempts go, the name is unique, the first code links it', async () => {
    const sb = fakeSupabase({ devices: [{ name: 'Phone', code: '111111' }] });
    await startEnroll(sb, 'Phone');
    const e = await startEnroll(sb, 'Phone');
    expect(e.ok).toBe(true);
    expect(sb.state.factors.filter((f) => f.status === 'unverified')).toHaveLength(1);
    expect(sb.state.factors.at(-1).friendly_name).toBe('Phone 2');
    expect(await confirmEnroll(sb, e.factorId, '999999', unique())).toEqual({ ok: false, error: 'WRONG_CODE' });
    expect(await confirmEnroll(sb, e.factorId, '222222', unique())).toEqual({ ok: true });
    expect(await devices(sb)).toHaveLength(2);
  });

  it(`at most ${MAX_DEVICES} devices`, async () => {
    const sb = fakeSupabase({ devices: Array.from({ length: MAX_DEVICES }, (_, i) => ({ name: `D${i}`, code: '1' })) });
    expect(await startEnroll(sb, 'One more')).toEqual({ ok: false, error: 'TOO_MANY_DEVICES' });
  });

  it('the last device cannot be removed', async () => {
    const sb = fakeSupabase({ devices: [{ name: 'Main', code: '1' }, { name: 'Spare', code: '2' }] });
    expect(await removeDevice(sb, 'nope')).toEqual({ ok: false, error: 'LAST_DEVICE' });
    expect(await removeDevice(sb, 'f1')).toEqual({ ok: true });
    expect(await removeDevice(sb, 'f0')).toEqual({ ok: false, error: 'LAST_DEVICE' });
  });

  it('the device sent back with the code is checked', () => {
    const form = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
    const good = { factorId: '0b5c1a2e-1111-4222-8333-944455556666', secret: 'JBSWY3DPEHPK3PXP', qr: 'data:image/svg+xml;utf-8,<svg/>' };
    expect(pendingEnroll(form(good))).toEqual(good);
    expect(pendingEnroll(form({ ...good, qr: 'javascript:alert(1)' }))).toBeNull();
    expect(pendingEnroll(form({ ...good, factorId: 'x' }))).toBeNull();
    expect(pendingEnroll(form({ ...good, secret: 'lower-case' }))).toBeNull();
  });
});
