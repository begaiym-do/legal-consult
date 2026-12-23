// Server-side keys for signing short-lived tokens and salting IP hashes.
// Derived from SUPABASE_SECRET_KEY, so no extra variable is needed. Without it (local work with no database)
// a random key per process is used: tokens then live only until the server restarts.
import { createHmac, hkdfSync, randomBytes } from 'node:crypto';
import { SUPABASE_SECRET_KEY } from '$app/env/private';

const fallback = randomBytes(32);
/** @type {Map<string, Buffer>} */
const cache = new Map();

/**
 * A 32-byte key for one purpose ('pending-login', 'ip-salt'…). Different purposes never share a key.
 * @param {string} purpose
 * @param {string | undefined} [master] for tests
 */
export function deriveKey(purpose, master = SUPABASE_SECRET_KEY) {
  const id = `${purpose}:${master ? 'env' : 'fallback'}`;
  let key = cache.get(id);
  if (!key) {
    const ikm = master ? Buffer.from(master) : fallback;
    key = Buffer.from(hkdfSync('sha256', ikm, Buffer.from('pz-legal-consult'), Buffer.from(purpose), 32));
    cache.set(id, key);
  }
  return key;
}

/** HMAC-SHA256 of a value with the key of one purpose, as hex. */
export function keyedHash(purpose, value) {
  return createHmac('sha256', deriveKey(purpose)).update(String(value)).digest('hex');
}
