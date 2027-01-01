// Personal cabinet of the client. The full page (records, documents, payments, «Мои данные») is stage 11;
// for now it greets the client, offers booking and logging out. Only with a cabinet session.
import { redirect } from '@sveltejs/kit';
import { openPayment } from '#lib/server/db/client-payments.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  if (locals.client?.kind !== 'account') redirect(303, '/login');
  const toPay = await openPayment(locals.client.clientId).catch(() => null);
  return { name: locals.client.name, toPay };
}
