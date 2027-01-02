// The client's subtitles panel «Что говорится» (stage 8b): the words and the Kyrgyz translation of their own
// consultation. No marks or facts: those are the lawyer's. Server, secret key, filtered by the client's session.
import { error, json } from '@sveltejs/kit';
import { clientTranscript } from '#lib/server/db/transcripts.js';
import { roomForClient } from '#lib/server/room/client-room.js';

const SLUG = /^[a-z0-9]{6,40}$/;
const NO_STORE = { 'cache-control': 'no-store' };

/** @type {import('./$types').RequestHandler} */
export async function GET({ params, locals }) {
  if (!SLUG.test(params.id)) error(404);
  const room = await roomForClient(params.id, locals.client);
  if (!room) error(404);
  if (room.transcriptionStart === 'none' || !room.transcriptConsent) return json({ segments: [] }, { headers: NO_STORE });
  try {
    return json({ segments: await clientTranscript(room.id) }, { headers: NO_STORE });
  } catch {
    return json({ segments: [] }, { status: 503, headers: NO_STORE });
  }
}
