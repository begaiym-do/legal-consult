// Current room state for the lawyer's page (Realtime signal and polling).
import { error, json } from '@sveltejs/kit';
import { lawyerRoom } from '#lib/server/db/room.js';
import { publicState } from '#lib/server/room/public-state.js';

/** @type {import('./$types').RequestHandler} */
export async function GET({ params, locals }) {
  if (!locals.supabase || !/^[0-9a-f-]{36}$/.test(params.id)) error(404);
  const room = await lawyerRoom(locals.supabase, params.id);
  if (!room) error(404);
  return json(publicState(room, 'lawyer', locals.lang), { headers: { 'cache-control': 'no-store' } });
}
