// Opens one uploaded document by a one-minute signed link (PDF as a download). Only for the booking's own link.
import { error, redirect } from '@sveltejs/kit';
import { documentLink } from '#lib/server/db/documents.js';
import { ownBooking } from '#lib/server/booking/done-link.js';

/** @type {import('./$types').RequestHandler} */
export async function GET({ url, setHeaders }) {
  const data = await ownBooking(url);
  if (!data) error(403);
  let link;
  try {
    link = await documentLink(String(data.consultationId), String(url.searchParams.get('id')));
  } catch {
    error(404);
  }
  setHeaders({ 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' });
  redirect(303, link);
}
