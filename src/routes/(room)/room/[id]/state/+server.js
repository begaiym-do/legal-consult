// Current room state for the client's page: asked again on every Realtime signal and by polling.
import { error, json } from '@sveltejs/kit';
import { dbConfigured } from '#lib/server/db/connection.js';
import { cancelledRoom } from '#lib/server/db/client-access.js';
import { roomForClient } from '#lib/server/room/client-room.js';
import { publicState } from '#lib/server/room/public-state.js';

/** @type {import('./$types').RequestHandler} */
export async function GET({ params, locals }) {
  if (!dbConfigured()) error(404);
  const room = await roomForClient(params.id, locals.client);
  // 410: the lawyer cancelled it while the client waited — the page reloads and shows why.
  if (!room) error((await cancelledRoom(params.id)) ? 410 : 404);
  return json(publicState(room, 'client', locals.lang), { headers: { 'cache-control': 'no-store' } });
}
