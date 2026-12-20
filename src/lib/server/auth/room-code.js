// Room code (RoomCode, spec 3.2): 4 digits from WhatsApp, 5 wrong codes → 15 minutes pause (in the database).
// The right code opens a client session for this consultation; no password is needed.
import business from '#config/business.js';
import * as access from '../db/client-access.js';
import { DbError } from '../db/errors.js';
import { codeSchema } from '../security/validate.js';
import { startClientSession } from './session.js';

/**
 * @param {{ slug: string, code: string, ipHash: string, cookies: import('@sveltejs/kit').Cookies,
 *   current: { clientId: string } | null }} input  current — the client already signed in, if any
 * @returns {Promise<{ ok: true, consultationId: string } | { ok: false, error: string, params?: Record<string, unknown> }>}
 */
export async function enterRoom({ slug, code, ipHash, cookies, current }) {
  if (!codeSchema(business.roomCodeDigits).safeParse(code).success) return { ok: false, error: 'WRONG_CODE_FORMAT' };
  let result;
  try {
    result = await access.checkRoomCode(slug, code.trim(), ipHash);
  } catch (e) {
    if (e instanceof DbError && ['WRONG_CODE', 'LOCKED', 'NOT_FOUND'].includes(e.code)) {
      return { ok: false, error: e.code, params: e.params };
    }
    throw e;
  }
  // A client signed into their own cabinet keeps that session; anyone else gets a room session.
  if (current?.clientId !== result.clientId) {
    await startClientSession(cookies, { clientId: result.clientId, kind: 'room', consultationId: result.consultationId, remember: false });
  }
  return { ok: true, consultationId: result.consultationId };
}
