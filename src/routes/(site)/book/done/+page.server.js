// «Вы записаны» (BookConfirmed): data from the sealed token of the booking; nothing is read from the database.
import { redirect } from '@sveltejs/kit';
import { openToken } from '#lib/server/auth/tokens.js';
import { DONE_TOKEN } from '#lib/server/booking/booking-form.js';

/** @type {import('./$types').PageServerLoad} */
export function load({ url, locals }) {
  const t = url.searchParams.get('t');
  const data = openToken(DONE_TOKEN, t);
  if (!data) redirect(303, '/book');
  return { booking: { startsAt: String(data.startsAt), minutes: Number(data.minutes), whatsapp: String(data.whatsapp) }, token: t, signedIn: Boolean(locals.client) };
}
