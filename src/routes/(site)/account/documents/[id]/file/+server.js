// Opens one document of the client's own consultation by a one-minute signed link.
import { error, redirect } from '@sveltejs/kit';
import { clientUpcoming } from '#lib/server/db/client-account.js';
import { documentLink } from '#lib/server/db/documents.js';

/** @type {import('./$types').RequestHandler} */
export async function GET({ locals, params, url, setHeaders }) {
  if (locals.client?.kind !== 'account') error(403);
  const c = await clientUpcoming(locals.client.clientId, String(params.id)).catch(() => null);
  if (!c) error(404);
  let link;
  try {
    link = await documentLink(c.id, String(url.searchParams.get('id')));
  } catch {
    error(404);
  }
  setHeaders({ 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' });
  redirect(303, link);
}
