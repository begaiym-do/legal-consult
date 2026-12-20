// Personal cabinet of the client. The full page (records, documents, payments, «Мои данные») is stage 11;
// for now it greets the client, offers booking and logging out. Only with a cabinet session.
import { redirect } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export function load({ locals }) {
  if (locals.client?.kind !== 'account') redirect(303, '/login');
  return { name: locals.client.name };
}
