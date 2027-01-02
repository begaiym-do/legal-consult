// Personal cabinet of the client (ClientAccount): the booking banner, «Мои консультации» with the document and
// the receipt, «Мои данные». Only with a cabinet session.
import { redirect } from '@sveltejs/kit';
import { clientConsultations, clientProfile } from '#lib/server/db/client-account.js';
import { openPayment } from '#lib/server/db/client-payments.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  if (locals.client?.kind !== 'account') redirect(303, '/login');
  const clientId = locals.client.clientId;
  const [consultations, profile, toPay] = await Promise.all([
    clientConsultations(clientId).catch(() => null),
    clientProfile(clientId).catch(() => null),
    openPayment(clientId).catch(() => null)
  ]);
  return {
    name: profile?.name ?? locals.client.name, whatsapp: profile?.whatsapp ?? null,
    consultations: consultations ?? [], failed: consultations === null, toPay
  };
}
