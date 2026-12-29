// «Something changed in the room» (spec 3.3): Supabase Realtime Broadcast on the channel room:<room_slug>.
// The message carries NO data — no names, no transcript, no summary. Pages that hear it ask the server again
// and do not trust the message itself. Never throws: if the signal is lost, the pages' polling catches up.
import { PUBLIC_SUPABASE_URL } from '$app/env/public';
import { SUPABASE_SECRET_KEY } from '$app/env/private';

export const ROOM_EVENT = 'changed';

/** Channel name of a room. */
export const roomTopic = (slug) => `room:${slug}`;

/** @param {string} slug */
export async function signalRoom(slug, fetcher = fetch) {
  if (!PUBLIC_SUPABASE_URL || !SUPABASE_SECRET_KEY || !slug) return false;
  try {
    const res = await fetcher(`${PUBLIC_SUPABASE_URL}/realtime/v1/api/broadcast`, {
      method: 'POST',
      headers: { apikey: SUPABASE_SECRET_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ topic: roomTopic(slug), event: ROOM_EVENT, payload: {} }] }),
      signal: AbortSignal.timeout(3000)
    });
    return res.ok;
  } catch {
    return false;
  }
}
