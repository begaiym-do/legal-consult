// Which room a signed-in client may see. A room session (by the code) opens only its own consultation;
// a cabinet session opens any consultation of this client. Anyone else gets nothing.
import { clientRoom } from '../db/room.js';

/**
 * @param {string} slug
 * @param {{ clientId: string, kind: string, consultationId: string | null } | null} client
 */
export async function roomForClient(slug, client) {
  if (!client) return null;
  if (client.kind !== 'account' && !client.consultationId) return null;
  const room = await clientRoom(slug, client.clientId);
  if (!room) return null;
  if (client.kind !== 'account' && client.consultationId !== room.id) return null;
  return room;
}
