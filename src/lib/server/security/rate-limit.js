// Request limits (protection against guessing passwords and codes, spam). Limits: src/config/security.js.
// Counted in the database (rate_limits) so they hold across all Vercel instances. Keys are hashed:
// e-mails, phones and IP addresses are never stored as they are.
import { createHash } from 'node:crypto';
import { rateLimits } from '#config/security.js';
import { dbConfigured, rpc, serverDb } from '../db/connection.js';

/** In-memory counters — only when there is no database (local development). */
const memory = new Map();

/** @param {string} value */
const hashKey = (value) => createHash('sha256').update(String(value).trim().toLowerCase()).digest('hex').slice(0, 32);

/**
 * Counts one attempt. Returns {allowed, remaining, resetAt}.
 * @param {keyof typeof rateLimits} name e.g. 'clientPasswordPerEmail'
 * @param {string} subject e-mail, phone, IP… (hashed before storing)
 */
export async function hitRateLimit(name, subject) {
  const limit = rateLimits[name];
  if (!limit) throw new Error(`Unknown rate limit: ${name}`);
  const key = `${name}:${hashKey(subject)}`;
  if (dbConfigured()) {
    return rpc(serverDb(), 'hit_rate_limit', { p_key: key, p_max: limit.max, p_window_seconds: limit.seconds });
  }
  return hitInMemory(key, limit.max, limit.seconds);
}

/** Same rule as the database function: fixed windows of `seconds`. Exported for tests. */
export function hitInMemory(key, max, seconds, now = Date.now()) {
  const windowStart = Math.floor(now / 1000 / seconds) * seconds * 1000;
  const id = `${key}@${windowStart}`;
  if (memory.size > 10_000) memory.clear();
  const hits = (memory.get(id) ?? 0) + 1;
  memory.set(id, hits);
  return { allowed: hits <= max, remaining: Math.max(max - hits, 0), resetAt: new Date(windowStart + seconds * 1000).toISOString() };
}
