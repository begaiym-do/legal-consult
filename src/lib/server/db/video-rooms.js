// Rooms the video service opened for a consultation (table video_rooms). Server only: a service task.
import { serverDb } from './connection.js';

const COLUMNS = 'provider, room_name, room_url, host_url, expires_at';
const toRoom = (r) => ({ provider: r.provider, roomName: r.room_name, roomUrl: r.room_url, hostUrl: r.host_url, expiresAt: new Date(r.expires_at) });

export const videoRoomStore = {
  /** @param {string} consultationId @param {string} provider */
  async get(consultationId, provider) {
    const { data, error } = await serverDb().from('video_rooms').select(COLUMNS)
      .eq('consultation_id', consultationId).eq('provider', provider).maybeSingle();
    if (error) return null;
    return data ? toRoom(data) : null;
  },

  /**
   * Saves a new room. If the other side saved one a moment ago, that one wins: { saved: false, room }.
   * @param {string} consultationId @param {string} provider
   * @param {{ roomName: string, roomUrl: string, hostUrl: string | null, expiresAt: Date }} room
   */
  async save(consultationId, provider, room) {
    const { error } = await serverDb().from('video_rooms').insert({
      consultation_id: consultationId, provider, room_name: room.roomName, room_url: room.roomUrl,
      host_url: room.hostUrl, expires_at: room.expiresAt.toISOString()
    });
    if (!error) return { saved: true, room: { provider, ...room } };
    if (error.code === '23505') return { saved: false, room: await this.get(consultationId, provider) };
    return { saved: false, room: null };
  },

  /** @param {string} consultationId */
  async list(consultationId) {
    const { data, error } = await serverDb().from('video_rooms').select(COLUMNS).eq('consultation_id', consultationId);
    return error || !data ? [] : data.map(toRoom);
  },

  /** @param {string} consultationId @param {string} provider */
  async remove(consultationId, provider) {
    await serverDb().from('video_rooms').delete().eq('consultation_id', consultationId).eq('provider', provider);
  }
};
