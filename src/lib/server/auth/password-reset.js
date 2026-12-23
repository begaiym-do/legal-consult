// «Забыли пароль» (ClientReset): the link is one-time and lives 1 hour. The answer is the same whether
// the e-mail exists or not. A new password closes every earlier session of the client (in the database).
import business from '#config/business.js';
import * as access from '../db/client-access.js';
import { DbError } from '../db/errors.js';
import { MailError, sendLetter } from '../email.js';
import { hitRateLimit } from '../security/rate-limit.js';
import { emailSchema } from '../security/validate.js';
import { passwordOk } from '#lib/logic/password-rules.js';
import { hashPassword } from './password.js';
import { randomToken, sealToken, tokenHash } from './tokens.js';

/**
 * @param {{ email: string, ip: string, lang: string, origin: string }} input
 * @returns {Promise<{ ok: true } | { ok: false, error: string, params?: Record<string, unknown> }>}
 */
export async function requestReset({ email, ip, lang, origin }) {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return { ok: false, error: 'EMAIL' };
  const perIp = await hitRateLimit('resetPerIp', ip);
  const perEmail = await hitRateLimit('resetPerEmail', parsed.data);
  if (!perIp.allowed || !perEmail.allowed) return { ok: false, error: 'TOO_MANY', params: { until: perEmail.resetAt } };

  const token = randomToken();
  const clientId = await access.createPasswordReset(parsed.data, tokenHash(token));
  if (!clientId) return { ok: true };
  // The e-mail travels with the link (sealed) only to show «Для кабинета …» and check «не похож на почту».
  const forEmail = sealToken('reset-email', { e: parsed.data }, business.passwordResetHours * 3600);
  const url = `${origin}/reset/new/${token}?for=${encodeURIComponent(forEmail)}`;
  try {
    await sendLetter({
      to: parsed.data, kind: 'reset', layout: 'link', lang,
      params: { url, name: await access.clientName(clientId), hours: business.passwordResetHours }
    });
  } catch (e) {
    if (e instanceof MailError) return { ok: false, error: 'MAIL' };
    throw e;
  }
  return { ok: true };
}

/**
 * @param {{ token: string, email: string, password: string, repeat: string }} input
 * @returns {Promise<{ ok: true } | { ok: false, error: string, fields?: Record<string, string> }>}
 */
export async function setNewPassword({ token, email, password, repeat }) {
  if (!passwordOk(password, email)) return { ok: false, error: 'FIELDS', fields: { password: 'auth.error.passwordRules' } };
  if (password !== repeat) return { ok: false, error: 'FIELDS', fields: { repeat: 'auth.error.passwordsDiffer' } };
  try {
    await access.resetPassword(tokenHash(token), await hashPassword(password));
    return { ok: true };
  } catch (e) {
    if (e instanceof DbError && e.code === 'LINK_INVALID') return { ok: false, error: 'LINK_INVALID' };
    throw e;
  }
}
