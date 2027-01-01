// The client's end screen (stage 9): the summary only once the lawyer sent it, «pending» while it is being
// prepared, and the payment. Server, secret key, filtered by the client's session (never through Realtime).
import { error, json } from '@sveltejs/kit';
import { clientEndPayment, clientSummary } from '#lib/server/db/summaries.js';
import { roomForClient } from '#lib/server/room/client-room.js';

const SLUG = /^[a-z0-9]{6,40}$/;
const NO_STORE = { 'cache-control': 'no-store' };

/** @type {import('./$types').RequestHandler} */
export async function GET({ params, locals }) {
  if (!SLUG.test(params.id)) error(404);
  const room = await roomForClient(params.id, locals.client);
  if (!room) error(404);
  const clientId = /** @type {{ clientId: string }} */ (locals.client).clientId;
  try {
    const [summary, payment] = await Promise.all([clientSummary(room.id, clientId), clientEndPayment(room.id, clientId)]);
    return json({ summary, payment }, { headers: NO_STORE });
  } catch {
    return json({ summary: null, payment: null }, { status: 503, headers: NO_STORE });
  }
}
