// Client: password step of the login and the signup form (spec 3.7, ClientLogin, ClientSignup).
// One answer for a wrong e-mail and a wrong password; the pause after N wrong passwords lives in the database.
import { hashPassword, verifyPassword } from './password.js';
import * as access from '../db/client-access.js';
import { DbError } from '../db/errors.js';
import { hitRateLimit } from '../security/rate-limit.js';
import { emailSchema, normalizeWhatsapp } from '../security/validate.js';
import { passwordOk } from '#lib/logic/password-rules.js';
import { recordConsent } from '../db/consents.js';
import { sendEmailCode } from './email-code.js';

/** A real hash to compare against when the e-mail is unknown, so both answers take the same time. */
let dummyHash = null;
const dummy = async () => (dummyHash ??= await hashPassword('not-a-real-password-1'));

/**
 * @typedef {{ ok: false, error: string, params?: Record<string, unknown>, fields?: Record<string, string> }} Failure
 * @typedef {{ ok: true, pending: { clientId: string, email: string, name: string, purpose: 'login' | 'signup' } }} Pending
 */

/**
 * Password step. On success a code is sent and the caller signs the pending step.
 * @param {{ email: string, password: string, ip: string, lang: string }} input
 * @returns {Promise<Pending | Failure>}
 */
export async function passwordStep({ email, password, ip, lang }) {
  const perIp = await hitRateLimit('clientPasswordPerIp', ip);
  if (!perIp.allowed) return { ok: false, error: 'LOCKED', params: { until: perIp.resetAt } };

  const parsed = emailSchema.safeParse(email);
  const account = parsed.success ? await access.loginLookup(parsed.data) : null;
  if (!account) {
    await verifyPassword(password, await dummy());
    // Unknown e-mail: count tries the same way, so the answer does not show whether the e-mail exists.
    const fake = await hitRateLimit('clientPasswordPerEmail', email);
    if (!fake.allowed) return { ok: false, error: 'LOCKED', params: { until: fake.resetAt } };
    return { ok: false, error: 'WRONG_PASSWORD', params: { attemptsLeft: fake.remaining } };
  }
  if (account.lockedUntil && new Date(account.lockedUntil) > new Date()) {
    return { ok: false, error: 'LOCKED', params: { until: account.lockedUntil } };
  }

  const matches = await verifyPassword(password, account.passwordHash);
  try {
    await access.loginResult(account.clientId, matches);
  } catch (e) {
    if (e instanceof DbError) return { ok: false, error: e.code, params: e.params };
    throw e;
  }

  const purpose = account.verified ? 'login' : 'signup';
  const name = await access.clientName(account.clientId);
  const pending = { clientId: account.clientId, email: parsed.data, name, purpose };
  const sent = await sendEmailCode(pending, lang);
  if (!sent.ok && sent.error !== 'TOO_OFTEN') return sent;
  return { ok: true, pending };
}

/**
 * Signup form. Field errors come back per field; typed values stay in the form.
 * @param {{ name: string, whatsapp: string, email: string, password: string, repeat: string,
 *   consent: boolean, ip: string, lang: string, privacyVersion: number }} input
 * @returns {Promise<Pending | Failure>}
 */
export async function signupStep(input) {
  /** @type {Record<string, string>} */
  const fields = {};
  const name = input.name.trim();
  const phone = normalizeWhatsapp(input.whatsapp);
  const email = emailSchema.safeParse(input.email);
  if (!name || name.length > 80) fields.name = 'auth.error.nameRequired';
  if (!phone) fields.whatsapp = 'auth.error.whatsapp';
  if (!email.success) fields.email = 'auth.error.email';
  if (!passwordOk(input.password, input.email)) fields.password = 'auth.error.passwordRules';
  else if (input.password !== input.repeat) fields.repeat = 'auth.error.passwordsDiffer';
  if (!input.consent) fields.consent = 'auth.error.consent';
  if (Object.keys(fields).length) return { ok: false, error: 'FIELDS', fields };

  const limit = await hitRateLimit('signupPerIp', input.ip);
  if (!limit.allowed) return { ok: false, error: 'TOO_MANY', params: { until: limit.resetAt } };

  let result;
  try {
    result = await access.signup(name, /** @type {string} */ (phone), email.data, await hashPassword(input.password));
  } catch (e) {
    if (e instanceof DbError && e.code === 'EMAIL_TAKEN') return { ok: false, error: 'FIELDS', fields: { email: 'auth.error.emailTaken' } };
    if (e instanceof DbError && e.code === 'WHATSAPP_TAKEN') return { ok: false, error: 'FIELDS', fields: { whatsapp: 'auth.error.whatsappTaken' } };
    throw e;
  }
  await recordConsent(result.clientId, 'privacy', input.privacyVersion);

  const pending = { clientId: result.clientId, email: email.data, name, purpose: /** @type {const} */ ('signup') };
  const sent = await sendEmailCode(pending, input.lang);
  if (!sent.ok) return sent;
  return { ok: true, pending };
}

