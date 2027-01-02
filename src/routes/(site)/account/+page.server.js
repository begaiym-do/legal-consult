// Personal cabinet of the client (ClientAccount): the booking banner, «Мои консультации» with the document and
// the receipt, «Мои данные». Only with a cabinet session.
import { redirect } from '@sveltejs/kit';
import features from '#config/features.js';
import { accountOf } from '#lib/server/db/client-access.js';
import { clientConsultations, clientProfile } from '#lib/server/db/client-account.js';
import { openPayment } from '#lib/server/db/client-payments.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, url }) {
  if (locals.client?.kind !== 'account') redirect(303, '/login');
  const clientId = locals.client.clientId;
  const [consultations, profile, toPay, account] = await Promise.all([
    clientConsultations(clientId).catch(() => null),
    clientProfile(clientId).catch(() => null),
    openPayment(clientId).catch(() => null),
    // «Изменить почту / пароль» only while switched on; only the e-mail goes to the page
    features.accountChanges ? accountOf(clientId).catch(() => null) : null
  ]);
  const changed = url.searchParams.get('changed');
  return {
    name: profile?.name ?? locals.client.name, whatsapp: profile?.whatsapp ?? null,
    consultations: consultations ?? [], failed: consultations === null, toPay,
    email: account?.email ?? null, changed: changed === 'email' || changed === 'password' ? changed : null
  };
}
