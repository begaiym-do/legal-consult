// «Мои документы» (sketch A, B): the client adds files to a consultation that is still ahead, from the cabinet.
// Only with a cabinet session and only for the client's own consultation.
import { error, redirect } from '@sveltejs/kit';
import { clientUpcoming } from '#lib/server/db/client-account.js';
import { listDocuments } from '#lib/server/db/documents.js';
import { documentActions } from '#lib/server/files/document-actions.js';

/** @param {import('@sveltejs/kit').RequestEvent} event */
async function own({ locals, params }) {
  if (locals.client?.kind !== 'account') return null;
  const c = await clientUpcoming(locals.client.clientId, String(params.id)).catch(() => null);
  return c ? { consultation: c, consultationId: c.id, clientId: locals.client.clientId } : null;
}

/** @type {import('./$types').PageServerLoad} */
export async function load(event) {
  if (event.locals.client?.kind !== 'account') redirect(303, '/login');
  const who = await own(event);
  if (!who) error(404);
  return { consultation: who.consultation, documents: await listDocuments(who.consultationId).catch(() => []) };
}

/** @type {import('./$types').Actions} */
export const actions = documentActions(own);
