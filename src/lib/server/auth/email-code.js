// The 6-digit code from a letter (spec 3.7): 10 minutes, one use, a new one cancels the old,
// «send again» not more than once a minute and 5 times an hour. Only the hash is kept in the database.
import business from '#config/business.js';
import * as access from '../db/client-access.js';
import { DbError } from '../db/errors.js';
import { MailError, sendLetter } from '../email.js';
import { hitRateLimit } from '../security/rate-limit.js';
import { codeSchema } from '../security/validate.js';

const KIND = { login: 'loginCode', signup: 'signupCode' };

/**
 * Issues a new code and sends it.
 * @param {{ clientId: string, email: string, name: string, purpose: 'login' | 'signup' }} pending
 * @param {string} lang
 * @returns {Promise<{ ok: true } | { ok: false, error: string, params?: Record<string, unknown> }>}
 */
export async function sendEmailCode(pending, lang) {
  const limit = await hitRateLimit('emailCodeResendPerEmail', pending.email);
  if (!limit.allowed) return { ok: false, error: 'TOO_MANY', params: { until: limit.resetAt } };
  let issued;
  try {
    issued = await access.issueEmailCode(pending.clientId, pending.purpose);
  } catch (e) {
    if (e instanceof DbError && e.code === 'TOO_OFTEN') return { ok: false, error: 'TOO_OFTEN', params: e.params };
    throw e;
  }
  try {
    await sendLetter({
      to: pending.email, kind: KIND[pending.purpose], layout: 'code', lang,
      params: { code: issued.code, name: pending.name, minutes: business.emailCodeMinutes }
    });
  } catch (e) {
    if (e instanceof MailError) return { ok: false, error: 'MAIL' };
    throw e;
  }
  return { ok: true };
}

/**
 * Checks a typed code. 3 wrong codes burn it (CODE_EXPIRED): then a new login is needed.
 * @returns {Promise<{ ok: true } | { ok: false, error: string, params?: Record<string, unknown> }>}
 */
export async function checkCode(pending, code) {
  if (!codeSchema(business.emailCodeDigits).safeParse(code).success) {
    return { ok: false, error: 'WRONG_CODE_FORMAT' };
  }
  try {
    await access.checkEmailCode(pending.clientId, pending.purpose, code.trim());
    return { ok: true };
  } catch (e) {
    if (e instanceof DbError && (e.code === 'WRONG_CODE' || e.code === 'CODE_EXPIRED')) {
      return { ok: false, error: e.code, params: e.params };
    }
    throw e;
  }
}
