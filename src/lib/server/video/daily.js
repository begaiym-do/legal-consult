// Daily adapter (main video service, spec 3.3): private rooms, a personal key (meeting token) for each
// person. The room name comes from the room slug, so a second visit finds the same room.
import { serverApis } from '#config/security.js';
import { callApi, unix } from './http.js';

/** @typedef {{ roomName: string, roomUrl: string, hostUrl: string | null, expiresAt: Date }} VideoRoom */

/**
 * @param {string} key DAILY_API_KEY
 * @param {typeof fetch} [fetcher]
 */
export function dailyAdapter(key, fetcher = fetch) {
  const api = serverApis.daily;
  const adapter = {
    name: 'daily',
    /** What the last failed request said (shown to the lawyer as a code for the developer). */
    problem: '',

    /**
     * @param {{ name: string, expiresAt: Date }} r
     * @returns {Promise<VideoRoom | null>}
     */
    async createRoom({ name, expiresAt }) {
      const body = {
        name,
        privacy: 'private',
        properties: {
          exp: unix(expiresAt), eject_at_room_exp: true, enable_prejoin_ui: false, enable_chat: false,
          enable_screenshare: true, max_participants: 4, lang: 'ru'
        }
      };
      let res = await callApi(`${api}/rooms`, key, { method: 'POST', body }, fetcher);
      // Already made by the other side a moment ago: take it. Any other 400 is a real refusal.
      if (!res.ok && res.status === 400 && /already exists/i.test(String(res.data?.info ?? ''))) {
        res = await callApi(`${api}/rooms/${encodeURIComponent(name)}`, key, {}, fetcher);
      }
      if (!res.ok || typeof res.data?.url !== 'string') {
        adapter.problem = `rooms ${res.problem || 'no url'}`;
        return null;
      }
      return { roomName: res.data.name ?? name, roomUrl: res.data.url, hostUrl: null, expiresAt };
    },

    /**
     * A personal key for one person. Audio only: the camera starts off and cannot be turned on.
     * @param {VideoRoom} room
     * @param {{ name: string, owner: boolean, audioOnly: boolean }} who
     */
    async join(room, { name, owner, audioOnly }) {
      const properties = {
        room_name: room.roomName, user_name: name.slice(0, 60), is_owner: owner, exp: unix(room.expiresAt),
        start_video_off: audioOnly, enable_screenshare: !audioOnly
      };
      const res = await callApi(`${api}/meeting-tokens`, key, { method: 'POST', body: { properties } }, fetcher);
      if (!res.ok || typeof res.data?.token !== 'string') {
        adapter.problem = `token ${res.problem || 'no token'}`;
        return null;
      }
      return { kind: /** @type {const} */ ('daily'), url: room.roomUrl, token: res.data.token };
    },

    /** @param {VideoRoom} room */
    async endRoom(room) {
      const res = await callApi(`${api}/rooms/${encodeURIComponent(room.roomName)}`, key, { method: 'DELETE' }, fetcher);
      return res.ok || res.status === 404;
    }
  };
  return adapter;
}
