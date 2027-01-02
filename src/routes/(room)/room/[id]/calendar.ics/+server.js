// «Добавить сроки в календарь» (spec 3.12): the steps with dates of a sent summary as an .ics file.
import { error } from '@sveltejs/kit';
import { clientSummary } from '#lib/server/db/summaries.js';
import { roomForClient } from '#lib/server/room/client-room.js';
import { stepsCalendar } from '#lib/logic/ics.js';

const SLUG = /^[a-z0-9]{6,40}$/;

/** @type {import('./$types').RequestHandler} */
export async function GET({ params, locals }) {
  if (!SLUG.test(params.id)) error(404);
  const room = await roomForClient(params.id, locals.client);
  if (!room) error(404);
  const s = await clientSummary(room.id, /** @type {{ clientId: string }} */ (locals.client).clientId).catch(() => null);
  if (s?.state !== 'sent') error(404);
  const ics = stepsCalendar({ uid: `${room.id}-summary`, title: room.topic, steps: s.steps });
  if (!ics) error(404);
  return new Response(ics, {
    headers: {
      'content-type': 'text/calendar; charset=utf-8',
      'content-disposition': 'attachment; filename="consultation.ics"',
      'cache-control': 'no-store'
    }
  });
}
