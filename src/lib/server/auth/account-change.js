// «Изменить почту» / «Изменить пароль» in the personal cabinet (stage 11, sketch Г). Each change needs the current
// password (wrong tries count toward the same pause as the login) and then a code from a letter: for a new e-mail the
// code goes to that e-mail, for a new password — to the current one. A new password closes the other sessions;
// after a new e-mail the old one gets «Почта изменена».
import business from '#config/business.js';
import * as access from '../db/client-access.js';
import { DbError } from '../db/errors.js';
import { MailError, sendLetter } from '../email.js';
import { hitRateLimit } from '../security/rate-limit.js';
import { codeSchema, emailSchema } from '../security/validate.js';
import { passwordOk } from '#lib/logic/password-rules.js';
import { hashPassword, verifyPassword } from './password.js';
import { maskEmail } from './pending.js';
import { openToken, sealToken } from './tokens.js';

/** @typedef {'email' | 'password'} Kind */
/** @typedef {{ ok: false, error: string, params?: Record<string, unknown>, fields?: Record<string, string> }} Failure */

const LETTER = { email: 'emailChangeCode', password: 'passwordChangeCode' };

const failure = (e) => {
  if (e instanceof DbError) return { ok: false, error: e.code, params: e.params };
  throw e;
};

async function sendCode(kind, to, code, name, lang) {
  try {
    await sendLetter({ to, kind: LETTER[kind], layout: 'code', lang, params: { code, name, minutes: business.emailCodeMinutes } });
    return null;
  } catch (e) {
    if (e instanceof MailError) return { ok: false, error: 'MAIL' };
    throw e;
  }
}

/** The current password: checked here, the result counts in the database like a login try. */
async function checkCurrent(clientId, current) {
  const account = await access.accountOf(clientId);
  if (!account) return { fail: { ok: false, error: 'NOT_FOUND' } };
  if (account.lockedUntil && new Date(account.lockedUntil) > new Date()) {
    return { fail: { ok: false, error: 'LOCKED', params: { until: account.lockedUntil } } };
  }
  const matches = await verifyPassword(current, account.passwordHash);
  try {
    await access.loginResult(clientId, matches);
  } catch (e) {
    const f = failure(e);
    return { fail: f.error === 'WRONG_PASSWORD' ? { ...f, fields: { current: 'change.error.wrongPassword' } } : f };
  }
  return { account };
}

/**
 * Step 1: the form. On success a code is sent; sentTo is the masked address for «Отправили на …».
 * @param {{ clientId: string, name: string, kind: Kind, current: string, value: string, repeat?: string, lang: string }} input
 * @returns {Promise<{ ok: true, sentTo: string } | Failure>}
 */
export async function startChange({ clientId, name, kind, current, value, repeat = '', lang }) {
  const limit = await hitRateLimit('emailCodeResendPerEmail', `change:${clientId}`);
  if (!limit.allowed) return { ok: false, error: 'TOO_MANY', params: { until: limit.resetAt } };
  if (!current) return { ok: false, error: 'FIELDS', fields: { current: 'change.error.required' } };
  let stored = value.trim();
  if (kind === 'email') {
    const parsed = emailSchema.safeParse(value);
    if (!parsed.success) return { ok: false, error: 'FIELDS', fields: { value: 'auth.error.email' } };
    stored = parsed.data;
  }
  const { account, fail } = await checkCurrent(clientId, current);
  if (fail) return fail;
  if (kind === 'email' && stored.toLowerCase() === account.email.toLowerCase()) {
    return { ok: false, error: 'FIELDS', fields: { value: 'change.error.sameEmail' } };
  }
  if (kind === 'password') {
    if (!passwordOk(value, account.email)) return { ok: false, error: 'FIELDS', fields: { value: 'auth.error.passwordRules' } };
    if (value !== repeat) return { ok: false, error: 'FIELDS', fields: { repeat: 'auth.error.passwordsDiffer' } };
    stored = await hashPassword(value);
  }
  let issued;
  try {
    issued = await access.startAccountChange(clientId, kind, stored);
  } catch (e) {
    const f = failure(e);
    return f.error === 'EMAIL_TAKEN' ? { ...f, fields: { value: 'db.error.EMAIL_TAKEN' } } : f;
  }
  return (await sendCode(kind, issued.sendTo, issued.code, name, lang)) ?? { ok: true, sentTo: maskEmail(issued.sendTo) };
}

/** «Прислать ещё раз»: the same change, a new code. */
export async function resendChange({ clientId, name, kind, lang }) {
  const limit = await hitRateLimit('emailCodeResendPerEmail', `change:${clientId}`);
  if (!limit.allowed) return { ok: false, error: 'TOO_MANY', params: { until: limit.resetAt } };
  let issued;
  try {
    issued = await access.startAccountChange(clientId, kind, null);
  } catch (e) {
    return failure(e);
  }
  return (await sendCode(kind, issued.sendTo, issued.code, name, lang)) ?? { ok: true, sentTo: maskEmail(issued.sendTo) };
}

/**
 * Step 2: the code. keepTokenHash: the session that made the change stays open.
 * @param {{ clientId: string, name: string, kind: Kind, code: string, keepTokenHash: string | null, lang: string, origin: string }} input
 * @returns {Promise<{ ok: true } | Failure>}
 */
export async function finishChange({ clientId, name, kind, code, keepTokenHash, lang, origin }) {
  if (!codeSchema(business.emailCodeDigits).safeParse(code).success) return { ok: false, error: 'WRONG_CODE_FORMAT' };
  let done;
  try {
    done = await access.finishAccountChange(clientId, kind, code.trim(), keepTokenHash);
  } catch (e) {
    return failure(e);
  }
  if (kind === 'email') {
    // the change is made; a letter that did not go out does not undo it
    await sendLetter({
      to: done.oldEmail, kind: 'emailChanged', layout: 'link', lang, params: { name, url: `${origin}/login`, email: maskEmail(done.newEmail) }
    }).catch(() => {});
  }
  return { ok: true };
}

const STEP_TTL = business.emailCodeMinutes * 60 + 5 * 60;

/** The code step: whose change and where the code went, in the page address (alone it changes nothing). */
export const signChange = (kind, clientId, sentTo) => sealToken(`change-${kind}`, { c: clientId, s: sentTo, i: Date.now() }, STEP_TTL);

/** @returns {{ sentTo: string, resendAt: string } | null} only for the client of this session */
export function readChange(kind, token, clientId) {
  const d = openToken(`change-${kind}`, token);
  if (!d || d.c !== clientId) return null;
  const issued = Number(d.i) || Date.now();
  return { sentTo: String(d.s ?? ''), resendAt: new Date(issued + business.emailCodeResendSeconds * 1000).toISOString() };
}
