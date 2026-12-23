// Random tokens, their SHA-256 for the database, and short sealed tokens that carry a pending step
// (password checked → waiting for the e-mail code) without a cookie.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { deriveKey } from '../security/secret.js';

/** 32 random bytes as base64url — goes into a cookie or a link, never into the database. */
export function randomToken() {
  return randomBytes(32).toString('base64url');
}

/** SHA-256 of a token in the form PostgREST accepts for bytea («\x…»). */
export function tokenHash(token) {
  return `\\x${createHash('sha256').update(String(token)).digest('hex')}`;
}

/**
 * Seals data for a limited time: encrypted and authenticated (AES-256-GCM), so the address bar and server logs
 * never show the e-mail or the name inside. Safe to put into a URL.
 * @param {string} purpose 'pending-login' | 'reset-email' …
 * @param {Record<string, unknown>} data
 * @param {number} ttlSeconds
 * @param {number} [now]
 */
export function sealToken(purpose, data, ttlSeconds, now = Date.now()) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', deriveKey(`token:${purpose}`), iv);
  cipher.setAAD(Buffer.from(purpose));
  const plain = Buffer.from(JSON.stringify({ ...data, exp: Math.floor(now / 1000) + ttlSeconds }));
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
}

/**
 * Data of a sealed token, or null if it is forged, for another purpose or expired.
 * @param {string} purpose
 * @param {string | null | undefined} token
 * @param {number} [now]
 */
export function openToken(purpose, token, now = Date.now()) {
  if (typeof token !== 'string' || token.length > 2000) return null;
  const raw = Buffer.from(token, 'base64url');
  if (raw.length < 29) return null;
  let data;
  try {
    const decipher = createDecipheriv('aes-256-gcm', deriveKey(`token:${purpose}`), raw.subarray(0, 12));
    decipher.setAAD(Buffer.from(purpose));
    decipher.setAuthTag(raw.subarray(12, 28));
    data = JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString());
  } catch {
    return null;
  }
  if (typeof data?.exp !== 'number' || data.exp * 1000 < now) return null;
  const { exp, ...rest } = data;
  return rest;
}
