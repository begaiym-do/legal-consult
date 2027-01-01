// Daily's built-in speech recognition (owner's choice, stage 7): the lawyer's switch starts and stops it in the
// consultation's Daily room. The text then reaches both browsers from the call itself.
import ai from '#config/ai.js';
import { serverApis } from '#config/security.js';
import { callApi } from '../video/http.js';

/**
 * @param {string} key DAILY_API_KEY
 * @param {typeof fetch} [fetcher]
 */
export function dailyTranscription(key, fetcher = fetch) {
  const room = (name) => `${serverApis.daily}/rooms/${encodeURIComponent(name)}/transcription`;
  return {
    /** @param {string} roomName */
    async start(roomName) {
      const res = await callApi(`${room(roomName)}/start`, key, { method: 'POST', body: { language: ai.speechLanguage } }, fetcher);
      // already running (a second press, another tab): that is what we want
      return res.ok || /already/i.test(String(res.data?.info ?? ''));
    },
    /** @param {string} roomName */
    async stop(roomName) {
      const res = await callApi(`${room(roomName)}/stop`, key, { method: 'POST', body: {} }, fetcher);
      return res.ok || /not (running|started)|no active/i.test(String(res.data?.info ?? ''));
    }
  };
}
