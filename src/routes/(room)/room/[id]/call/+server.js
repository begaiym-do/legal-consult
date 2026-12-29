// The client's key to the call (POST: it may open a room at the video service).
import { error } from '@sveltejs/kit';
import { roomForClient } from '#lib/server/room/client-room.js';
import { joinResponse } from '#lib/server/room/join.js';

/** @type {import('./$types').RequestHandler} */
export async function POST({ params, locals }) {
  const room = await roomForClient(params.id, locals.client);
  if (!room) error(404);
  return joinResponse(room, 'client', locals.lang);
}
