// The lawyer's key to the call. The hooks already checked AAL2; the lawyer's own token reads the room.
import { error } from '@sveltejs/kit';
import { lawyerRoom } from '#lib/server/db/room.js';
import { joinResponse } from '#lib/server/room/join.js';

const ID = /^[0-9a-f-]{36}$/;

/** @type {import('./$types').RequestHandler} */
export async function POST({ params, locals }) {
  if (!locals.supabase || !ID.test(params.id)) error(404);
  const room = await lawyerRoom(locals.supabase, params.id);
  if (!room) error(404);
  return joinResponse(room, 'lawyer', locals.lang);
}
