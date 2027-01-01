// «Квитанция» in the personal cabinet: a one-minute link to the client's own receipt.
import { error, redirect } from '@sveltejs/kit';
import { clientReceiptLink } from '#lib/server/db/client-account.js';

/** @type {import('./$types').RequestHandler} */
export async function GET({ locals, params, setHeaders }) {
  if (locals.client?.kind !== 'account') redirect(303, '/login');
  let url;
  try {
    url = await clientReceiptLink(locals.client.clientId, params.id);
  } catch (e) {
    error(e?.code === 'NOT_FOUND' ? 404 : 503);
  }
  setHeaders({ 'cache-control': 'no-store' });
  redirect(303, url);
}
