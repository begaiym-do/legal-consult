// «Квитанция отправлена» (PaySent). Only for the client of this payment; an unpaid one goes back to the payment page.
import { error, redirect } from '@sveltejs/kit';
import { loginFor } from '#lib/server/auth/return-to.js';
import { clientPayment } from '#lib/server/db/client-payments.js';
import { dbConfigured } from '#lib/server/db/connection.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, params, url }) {
  if (!locals.client) redirect(303, loginFor(`/pay/${params.id}`));
  if (!dbConfigured()) error(503);
  const p = await clientPayment(params.id, locals.client.clientId).catch(() => null);
  if (!p) error(404);
  if (p.status === 'unpaid' || p.status === 'rejected') redirect(303, `/pay/${p.id}`);
  return {
    sent: {
      status: p.status, amount: p.transferAmount ?? p.amount, code: p.code, fileName: p.fileName, submittedAt: p.submittedAt,
      mailed: url.searchParams.get('mail') !== '0', docUrl: p.consultation.docUrl
    }
  };
}
