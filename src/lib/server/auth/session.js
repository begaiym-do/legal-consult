// Client session (spec 3.7, 4.2): a random token in the cookie __Host-pz_session, only its SHA-256 in the database.
// Data of the client is always read with the client_id of the session.
import { deleteCookie, setCookie } from '../cookies.js';
import * as access from '../db/client-access.js';
import { dbConfigured } from '../db/connection.js';
import { randomToken, tokenHash } from './tokens.js';

export const SESSION_COOKIE = '__Host-pz_session';
export const SESSION_DAYS = 30;

/**
 * Opens a session after the e-mail code (kind 'account') or the room code (kind 'room').
 * @param {import('@sveltejs/kit').Cookies} cookies
 * @param {{ clientId: string, kind?: 'account' | 'room', consultationId?: string | null, remember?: boolean }} who
 *   remember: false — the cookie lives until the browser is closed (the database still ends it after 30 days)
 */
export async function startClientSession(cookies, { clientId, kind = 'account', consultationId = null, remember = true }) {
  const token = randomToken();
  await access.createSession(clientId, tokenHash(token), kind, consultationId, SESSION_DAYS);
  setCookie(cookies, SESSION_COOKIE, token, { session: !remember });
}

/**
 * Who is signed in, or null. A broken or unknown cookie is removed.
 * @param {import('@sveltejs/kit').Cookies} cookies
 * @returns {Promise<{ clientId: string, kind: string, consultationId: string | null, name: string } | null>}
 */
export async function readClientSession(cookies) {
  const token = cookies.get(SESSION_COOKIE);
  if (!token || !dbConfigured()) return null;
  try {
    const client = await access.sessionClient(tokenHash(token));
    if (!client) deleteCookie(cookies, SESSION_COOKIE);
    return client ?? null;
  } catch {
    return null;
  }
}

/** Log out: the session is closed in the database and the cookie is removed. */
export async function endClientSession(cookies) {
  const token = cookies.get(SESSION_COOKIE);
  if (token && dbConfigured()) {
    try {
      await access.revokeSession(tokenHash(token));
    } catch {
      // the cookie is removed anyway
    }
  }
  deleteCookie(cookies, SESSION_COOKIE);
}
