// Google Authenticator (Supabase MFA TOTP, spec 3.7): set up, check a code, devices (up to 10).
// Every device is its own factor with its own key, so a code is tried against each device.
import site from '#config/site.js';
import { hitRateLimit } from '../security/rate-limit.js';

export const MAX_DEVICES = 10;

/** Verified devices, oldest first. */
export async function devices(supabase) {
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) return [];
  return (data?.totp ?? [])
    .filter((f) => f.status === 'verified')
    .map((f) => ({ id: f.id, name: f.friendly_name ?? '', createdAt: f.created_at }))
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
}

/**
 * Starts adding a device: QR code (SVG from Supabase) and the key for typing by hand.
 * Unfinished earlier attempts are removed first.
 * @param {string} name e.g. «Основной телефон»; made unique if needed
 */
export async function startEnroll(supabase, name) {
  const { data: list } = await supabase.auth.mfa.listFactors();
  for (const f of list?.all ?? []) {
    if (f.factor_type === 'totp' && f.status !== 'verified') await supabase.auth.mfa.unenroll({ factorId: f.id });
  }
  // Names of the devices that stay (unfinished attempts were just removed).
  const taken = new Set((list?.all ?? []).filter((f) => f.status === 'verified').map((f) => f.friendly_name));
  if ((list?.totp ?? []).filter((f) => f.status === 'verified').length >= MAX_DEVICES) return { ok: false, error: 'TOO_MANY_DEVICES' };
  let friendlyName = name;
  for (let n = 2; taken.has(friendlyName); n += 1) friendlyName = `${name} ${n}`;
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName, issuer: site.name.ru });
  if (error || !data) return { ok: false, error: 'ENROLL_FAILED' };
  return { ok: true, factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

/**
 * The device being added, as the page sent it back with the code (after a wrong code the same QR code stays).
 * @param {FormData} form
 */
export function pendingEnroll(form) {
  const factorId = String(form.get('factorId') ?? '');
  const secret = String(form.get('secret') ?? '');
  const qr = String(form.get('qr') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(factorId) || !/^[A-Z2-7]{16,64}$/.test(secret) || !qr.startsWith('data:image/svg+xml')) return null;
  return { factorId, secret, qr };
}

/** Checks the first code of a new device; success raises the session to AAL2. */
export async function confirmEnroll(supabase, factorId, code, userId) {
  const limit = await hitRateLimit('lawyerCode', userId);
  if (!limit.allowed) return { ok: false, error: 'TOO_MANY_CODES', params: { until: limit.resetAt } };
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  return error ? { ok: false, error: 'WRONG_CODE' } : { ok: true };
}

/** Checks a code against every device (login, repeated code for important actions). */
export async function verifyAnyDevice(supabase, code, userId) {
  const limit = await hitRateLimit('lawyerCode', userId);
  if (!limit.allowed) return { ok: false, error: 'TOO_MANY_CODES', params: { until: limit.resetAt } };
  for (const d of await devices(supabase)) {
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: d.id, code });
    if (!error) return { ok: true };
  }
  return { ok: false, error: 'WRONG_CODE' };
}

export async function removeDevice(supabase, factorId) {
  const list = await devices(supabase);
  if (list.length <= 1 || !list.some((d) => d.id === factorId)) return { ok: false, error: 'LAST_DEVICE' };
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  return error ? { ok: false, error: 'REMOVE_FAILED' } : { ok: true };
}
