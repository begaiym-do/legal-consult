// The transcript of the consultation for the lawyer's page (spec 3.2: «Браузер юриста отправляет готовые фразы»).
// GET: what is kept so far. POST: one finished phrase from the Daily call; the database keeps it only while
// the transcription is on. The lawyer's own token: RLS and the database function check the role and AAL2.
import { error, json } from '@sveltejs/kit';
import { DbError } from '#lib/server/db/errors.js';
import { addTranscriptSegment, lawyerRoom, transcript } from '#lib/server/db/room.js';
import { offsetMs } from '#lib/server/room/transcription.js';

const ID = /^[0-9a-f-]{36}$/;
const MAX_TEXT = 5000;
const NO_STORE = { 'cache-control': 'no-store' };

/** @param {import('./$types').RequestEvent} event */
async function roomOf({ params, locals }) {
  if (!locals.supabase || !ID.test(params.id)) error(404);
  const room = await lawyerRoom(locals.supabase, params.id);
  if (!room) error(404);
  return { sb: locals.supabase, room };
}

/** @type {import('./$types').RequestHandler} */
export async function GET(event) {
  const { sb, room } = await roomOf(event);
  try {
    return json({ segments: await transcript(sb, room.id) }, { headers: NO_STORE });
  } catch {
    return json({ segments: [] }, { status: 503, headers: NO_STORE });
  }
}

/** @type {import('./$types').RequestHandler} */
export async function POST(event) {
  const body = await event.request.json().catch(() => null);
  const speaker = body?.speaker;
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!['lawyer', 'client'].includes(speaker) || !text || text.length > MAX_TEXT) error(400);
  const { sb, room } = await roomOf(event);
  const startedMs = offsetMs(room.startedAt);
  try {
    const id = await addTranscriptSegment(sb, room.id, speaker, text, startedMs);
    return json({ id, startedMs }, { headers: NO_STORE });
  } catch (e) {
    // off or paused a moment ago: the phrase is simply not kept
    return json({ error: e instanceof DbError ? e.code : 'UNAVAILABLE' }, { status: 409, headers: NO_STORE });
  }
}
