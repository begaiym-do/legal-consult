// Client passwords (owner's decision, stage 2): own table, scrypt from Node.js — no extra library.
// Stored string: scrypt$<log2 N>$<r>$<p>$<salt base64>$<hash base64>. The database never sees the password.
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb);
const PARAMS = { logN: 15, r: 8, p: 1, keyLength: 64, saltLength: 16 };
const MAX_MEMORY = 128 * 1024 * 1024;

/** @param {string} password @returns {Promise<string>} */
export async function hashPassword(password) {
  const salt = randomBytes(PARAMS.saltLength);
  const key = /** @type {Buffer} */ (
    await scrypt(password.normalize('NFC'), salt, PARAMS.keyLength, {
      N: 2 ** PARAMS.logN, r: PARAMS.r, p: PARAMS.p, maxmem: MAX_MEMORY
    })
  );
  return ['scrypt', PARAMS.logN, PARAMS.r, PARAMS.p, salt.toString('base64'), key.toString('base64')].join('$');
}

/** @param {string} password @param {string} stored @returns {Promise<boolean>} */
export async function verifyPassword(password, stored) {
  const parts = String(stored).split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, logN, r, p, saltB64, hashB64] = parts;
  const expected = Buffer.from(hashB64, 'base64');
  const key = /** @type {Buffer} */ (
    await scrypt(password.normalize('NFC'), Buffer.from(saltB64, 'base64'), expected.length, {
      N: 2 ** Number(logN), r: Number(r), p: Number(p), maxmem: MAX_MEMORY
    })
  );
  return key.length === expected.length && timingSafeEqual(key, expected);
}

/** True if the stored hash uses weaker settings than today's and should be replaced after a successful login. */
export function needsRehash(stored) {
  const [, logN, r, p] = String(stored).split('$');
  return Number(logN) < PARAMS.logN || Number(r) < PARAMS.r || Number(p) < PARAMS.p;
}
