// The lawyer's switch «Расшифровка» (owner's decision 2027-01-01): the database says off · on · paused,
// and the speech service (server/speech/) follows. If the service does not start, the switch goes back to off,
// so the room never shows «Идёт расшифровка» while nothing is heard.
import { DbError } from '../db/errors.js';
import * as db from '../db/room.js';
import { applyTranscription } from '../speech/provider.js';

export const STATES = ['off', 'on', 'paused'];

/**
 * @param {import('@supabase/supabase-js').SupabaseClient} sb lawyer's client
 * @param {{ id: string }} room
 * @param {string} state
 * @param {{ apply?: typeof applyTranscription, set?: typeof db.setTranscription }} [deps]
 */
export async function switchTranscription(sb, room, state, deps = {}) {
  const { apply = applyTranscription, set = db.setTranscription } = deps;
  if (!STATES.includes(state)) throw new DbError('BAD_STATE');
  await set(sb, room.id, state);
  if (await apply(room.id, /** @type {'off' | 'on' | 'paused'} */ (state))) return;
  if (state === 'on') {
    await set(sb, room.id, 'off');
    throw new DbError('SPEECH_FAILED');
  }
}

/** Milliseconds since the consultation began: where a phrase sits in the conversation. */
export const offsetMs = (startedAt, now = Date.now()) => Math.max(0, Math.round(now - Date.parse(startedAt ?? '') || 0));
