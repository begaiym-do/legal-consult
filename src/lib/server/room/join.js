// Letting a person into the call of a live consultation. Both rooms (client and lawyer) use this,
// so the rules are one: only while live, only the channel the database says now.
import { json } from '@sveltejs/kit';
import site from '#config/site.js';
import { readConnection } from '../db/connection-settings.js';
import { serverDb } from '../db/connection.js';
import { joinCall } from '../video/provider.js';

/**
 * @param {any} room from db/room.js
 * @param {'client' | 'lawyer'} role
 * @param {string} lang
 */
export async function joinResponse(room, role, lang) {
  const headers = { 'cache-control': 'no-store' };
  if (room.status !== 'live') return json({ kind: 'none', reason: 'notLive' }, { headers });
  const settings = await readConnection(serverDb());
  const name = role === 'lawyer' ? (site.lawyerName[lang] ?? site.lawyerName.ru) : room.client.name;
  const call = await joinCall({
    consultation: room, channel: room.channel ?? 'video', settings, who: { name, owner: role === 'lawyer' }
  });
  return json({ ...call, channel: room.channel ?? 'video' }, { headers });
}
