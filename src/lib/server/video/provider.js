// The only door to video (rule 16, spec 3.3): create a room, let a person in, end. Pages never talk
// to Daily or Whereby themselves. Which service — choose-provider.js; services — the adapters next door.
// Every function here answers; a failing service gives { kind: 'none' } and the room keeps working
// (timer, document, laws) — the lawyer can switch the connection from the menu.
import { DAILY_API_KEY, WHEREBY_API_KEY } from '$app/env/private';
import { videoRoomStore } from '../db/video-rooms.js';
import { isAudioOnly } from './audio-only.js';
import { providerFor } from './choose-provider.js';
import { dailyAdapter } from './daily.js';
import { wherebyAdapter } from './whereby.js';
import { whatsappCall } from './whatsapp.js';

// How long a room lives after the planned end: the consultation may run longer (spec 3.2.5).
const ROOM_SPARE_MS = 4 * 60 * 60 * 1000;
// A room that ends sooner than this is made again.
const ROOM_MIN_LEFT_MS = 10 * 60 * 1000;
const TEST_ROOM_MS = 15 * 60 * 1000;

/** @param {string} provider */
function defaultAdapter(provider) {
  if (provider === 'daily' && DAILY_API_KEY) return dailyAdapter(DAILY_API_KEY);
  if (provider === 'whereby' && WHEREBY_API_KEY) return wherebyAdapter(WHEREBY_API_KEY);
  return null;
}

/** Services whose key is set (Settings → Связь lists only these). */
export function connectedProviders(adapterFor = defaultAdapter) {
  return ['daily', 'whereby'].filter((p) => adapterFor(p) !== null);
}

/** @param {string | null} provider @param {string} reason */
const none = (provider, reason) => ({ kind: /** @type {const} */ ('none'), provider, reason });

/**
 * Lets one person into the call for the channel the consultation is on now.
 * @param {{ consultation: { id: string, slug: string, startsAt: string, durationMinutes: number },
 *   channel: string, settings: any, who: { name: string, owner: boolean } }} input
 * @param {{ adapterFor?: typeof defaultAdapter, store?: typeof videoRoomStore, now?: Date }} [deps]
 */
export async function joinCall({ consultation, channel, settings, who }, deps = {}) {
  const { adapterFor = defaultAdapter, store = videoRoomStore, now = new Date() } = deps;
  if (channel === 'whatsapp') return whatsappCall();
  const provider = providerFor(channel, settings);
  const adapter = provider ? adapterFor(provider) : null;
  if (!provider || !adapter) return none(provider, 'notConnected');

  let room = await store.get(consultation.id, provider);
  if (room && room.expiresAt.getTime() - now.getTime() < ROOM_MIN_LEFT_MS) {
    await adapter.endRoom(room);
    await store.remove(consultation.id, provider);
    room = null;
  }
  if (!room) {
    const plannedEnd = Math.max(now.getTime(), new Date(consultation.startsAt).getTime()) + consultation.durationMinutes * 60000;
    const made = await adapter.createRoom({ name: `lc-${consultation.slug}`, expiresAt: new Date(plannedEnd + ROOM_SPARE_MS) });
    if (!made) return none(provider, 'failed');
    const result = await store.save(consultation.id, provider, made);
    // The other side made one at the same moment: use theirs, drop ours (Daily gives the same room anyway).
    if (!result.saved && result.room && result.room.roomName !== made.roomName) await adapter.endRoom(made);
    room = result.room ?? made;
  }
  const audioOnly = isAudioOnly(channel);
  const joined = await adapter.join(room, { ...who, audioOnly });
  if (!joined) return none(provider, 'failed');
  return { ...joined, provider, audioOnly };
}

/**
 * Ends every call of the consultation (after «Завершить»). Never throws.
 * @param {string} consultationId
 * @param {{ adapterFor?: typeof defaultAdapter, store?: typeof videoRoomStore }} [deps]
 */
export async function endCalls(consultationId, deps = {}) {
  const { adapterFor = defaultAdapter, store = videoRoomStore } = deps;
  try {
    for (const room of await store.list(consultationId)) {
      const adapter = adapterFor(room.provider);
      if (adapter) await adapter.endRoom(room);
      await store.remove(consultationId, room.provider);
    }
  } catch {
    // the rooms expire on their own
  }
}

/**
 * «Пробный звонок» in Settings → Связь: a short room only for the lawyer. Not saved anywhere.
 * @param {string} provider @param {string} name @param {boolean} audioOnly
 * @param {{ adapterFor?: typeof defaultAdapter, now?: Date }} [deps]
 */
export async function testCall(provider, name, audioOnly, deps = {}) {
  const { adapterFor = defaultAdapter, now = new Date() } = deps;
  const adapter = adapterFor(provider);
  if (!adapter) return none(provider, 'notConnected');
  const id = crypto.randomUUID().replaceAll('-', '').slice(0, 12);
  const room = await adapter.createRoom({ name: `lc-test-${id}`, expiresAt: new Date(now.getTime() + TEST_ROOM_MS) });
  if (!room) return none(provider, 'failed');
  const joined = await adapter.join(room, { name, owner: true, audioOnly });
  if (!joined) return none(provider, 'failed');
  return { ...joined, provider, audioOnly };
}
