// The only door to speech recognition (rule 16). Now: Daily's built-in transcription in the consultation's
// Daily room. On Whereby and in WhatsApp there is no Daily room, so nothing is recognised there.
// Never throws: a failing service gives false and the consultation goes on.
import { DAILY_API_KEY } from '$app/env/private';
import { videoRoomStore } from '../db/video-rooms.js';
import { dailyTranscription } from './daily-transcription.js';

const defaults = {
  service: () => (DAILY_API_KEY?.trim() ? dailyTranscription(DAILY_API_KEY.trim()) : null),
  store: videoRoomStore
};

/**
 * Starts (on) or stops (paused, off) the recognition for this consultation.
 * @param {string} consultationId
 * @param {'on' | 'paused' | 'off'} state
 * @param {Partial<typeof defaults>} [deps]
 * @returns {Promise<boolean>} whether the service did it
 */
export async function applyTranscription(consultationId, state, deps = {}) {
  const { service, store } = { ...defaults, ...deps };
  try {
    const speech = service();
    const room = await store.get(consultationId, 'daily');
    if (!speech || !room) return state !== 'on';
    return state === 'on' ? await speech.start(room.roomName) : await speech.stop(room.roomName);
  } catch {
    return false;
  }
}
