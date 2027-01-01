// The step between the password (or the signup form) and the e-mail code: who is waiting for which code.
// Carried in the address of the code page as a sealed token (no extra cookie); it lives as long as the code
// plus a little, and alone it opens nothing — the code from the letter is still needed.
import business from '#config/business.js';
import { safeReturn } from './return-to.js';
import { openToken, sealToken } from './tokens.js';

const TTL = business.emailCodeMinutes * 60 + 5 * 60;

/**
 * @param {{ clientId: string, email: string, name: string, purpose: 'login' | 'signup', next?: string | null }} p next: page to return to
 * @param {boolean} [remember]
 */
export const signPending = (p, remember = false) =>
  sealToken(`pending-${p.purpose}`, { c: p.clientId, e: p.email, n: p.name, r: remember ? 1 : 0, i: Date.now(), x: p.next ?? null }, TTL);

/**
 * @param {'login' | 'signup'} purpose
 * @param {string | null} token
 * @returns {{ clientId: string, email: string, name: string, purpose: 'login' | 'signup', remember: boolean,
 *   resendAt: string, next: string | null } | null}  resendAt — when «Отправить код ещё раз» opens (a minute after the code was sent)
 */
export function readPending(purpose, token) {
  const d = openToken(`pending-${purpose}`, token);
  if (!d || typeof d.c !== 'string' || typeof d.e !== 'string') return null;
  const issued = Number(d.i) || Date.now();
  return {
    clientId: d.c, email: d.e, name: String(d.n ?? ''), purpose, remember: d.r === 1, next: safeReturn(d.x),
    resendAt: new Date(issued + business.emailCodeResendSeconds * 1000).toISOString()
  };
}

/** «aigul@example.com» → «ai•••@example.com» (ClientLoginCode). */
export function maskEmail(email) {
  const [local, domain] = String(email).split('@');
  if (!domain) return '•••';
  return `${local.slice(0, Math.min(2, Math.max(1, local.length - 1)))}•••@${domain}`;
}
