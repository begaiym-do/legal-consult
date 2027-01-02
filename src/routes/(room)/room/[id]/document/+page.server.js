// «Открыть документ»: the document draft the lawyer checked and sent, as a page to print or save as PDF.
// Only for this client and only once it is sent (spec 9: never by a direct address before «Отправить»).
import { error } from '@sveltejs/kit';
import { clientSummary } from '#lib/server/db/summaries.js';
import { roomForClient } from '#lib/server/room/client-room.js';

const SLUG = /^[a-z0-9]{6,40}$/;

/** @type {import('./$types').PageServerLoad} */
export async function load({ params, locals }) {
  if (!SLUG.test(params.id)) error(404);
  const room = await roomForClient(params.id, locals.client);
  if (!room) error(404);
  const s = await clientSummary(room.id, /** @type {{ clientId: string }} */ (locals.client).clientId).catch(() => null);
  if (s?.state !== 'sent' || !s.document) error(404);
  return { slug: room.slug, title: s.documentTitle || room.topic, document: s.document };
}
