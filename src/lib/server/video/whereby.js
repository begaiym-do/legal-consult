// Whereby adapter (backup video service): a meeting with its own link; the lawyer gets the host link.
// The call is shown in a frame with Whereby's own buttons.
import { serverApis } from '#config/security.js';
import { callApi } from './http.js';

/**
 * @param {string} key WHEREBY_API_KEY
 * @param {typeof fetch} [fetcher]
 */
export function wherebyAdapter(key, fetcher = fetch) {
  const api = serverApis.whereby;
  const adapter = {
    name: 'whereby',
    /** What the last failed request said (shown to the lawyer as a code for the developer). */
    problem: '',

    /** @param {{ name: string, expiresAt: Date }} r */
    async createRoom({ expiresAt }) {
      const body = { endDate: expiresAt.toISOString(), fields: ['hostRoomUrl'], roomMode: 'normal', roomNamePrefix: 'consult' };
      const res = await callApi(`${api}/meetings`, key, { method: 'POST', body }, fetcher);
      const d = res.data;
      if (!res.ok || typeof d?.meetingId !== 'string' || typeof d?.roomUrl !== 'string') {
        adapter.problem = `meetings ${res.problem || 'no url'}`;
        return null;
      }
      return { roomName: d.meetingId, roomUrl: d.roomUrl, hostUrl: typeof d.hostRoomUrl === 'string' ? d.hostRoomUrl : null, expiresAt };
    },

    /**
     * @param {{ roomUrl: string, hostUrl: string | null }} room
     * @param {{ name: string, owner: boolean, audioOnly: boolean }} who
     */
    async join(room, { name, owner, audioOnly }) {
      const url = new URL(owner && room.hostUrl ? room.hostUrl : room.roomUrl);
      url.searchParams.set('displayName', name.slice(0, 60));
      url.searchParams.set('minimal', '');
      url.searchParams.set('skipMediaPermissionPrompt', '');
      if (audioOnly) url.searchParams.set('video', 'off');
      return { kind: /** @type {const} */ ('frame'), url: url.toString().replace(/=(?=&|$)/g, '') };
    },

    /** @param {{ roomName: string }} room */
    async endRoom(room) {
      const res = await callApi(`${api}/meetings/${encodeURIComponent(room.roomName)}`, key, { method: 'DELETE' }, fetcher);
      return res.ok || res.status === 404;
    }
  };
  return adapter;
}
