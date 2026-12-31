// Payment page (PayUpload, PayPhone): what to pay, where, the code, and the receipt (spec 3.4).
// Only for the client of this payment; the receipt goes to the private bucket and to the lawyer's e-mail.
import { error, fail, redirect } from '@sveltejs/kit';
import { loginFor } from '#lib/server/auth/return-to.js';
import { clientPayment, currentRequisites, receiptUploadLink } from '#lib/server/db/client-payments.js';
import { dbConfigured } from '#lib/server/db/connection.js';
import { checkFileInfo, sealUpload } from '#lib/server/pay/receipt-form.js';
import { sendReceipt } from '#lib/server/pay/send-receipt.js';
import { hitRateLimit } from '#lib/server/security/rate-limit.js';
import { clientView } from '#lib/logic/requisites.js';
import { siteDay } from '#lib/logic/site-time.js';

const OPEN = ['unpaid', 'rejected'];

/** The payment of the client in the session, or a redirect to the login. */
async function own({ locals, params, url }) {
  if (!locals.client) redirect(303, loginFor(url.pathname));
  if (!dbConfigured()) error(503);
  const payment = await clientPayment(params.id, locals.client.clientId).catch(() => null);
  if (!payment) error(404);
  return payment;
}

/** @type {import('./$types').PageServerLoad} */
export async function load(event) {
  const payment = await own(event);
  if (!OPEN.includes(payment.status)) redirect(303, `/pay/${payment.id}/sent`);
  const requisites = await currentRequisites().catch(() => null);
  return {
    payment: { ...payment, receiptPath: undefined },
    requisites: requisites && (requisites.showBank || requisites.showPhone) ? clientView(requisites, payment.code) : null,
    clientName: event.locals.client?.name ?? '',
    minDate: siteDay(new Date(payment.consultation.startsAt)),
    today: siteDay(new Date())
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  // The browser asks for a one-time link and uploads the file itself (a site function takes at most 4.5 MB).
  prepare: async (event) => {
    const payment = await own(event);
    if (!OPEN.includes(payment.status)) return fail(409, { fileError: 'sent' });
    const form = await event.request.formData();
    const bad = checkFileInfo(form.get('size'), form.get('type'));
    if (bad) return fail(400, { fileError: bad });
    const limit = await hitRateLimit('receiptUploadsPerClient', payment.id);
    if (!limit.allowed) return fail(429, { fileError: 'tooOften' });
    try {
      const link = await receiptUploadLink(payment.id);
      return { upload: sealUpload(payment.id, link.name), uploadUrl: link.url };
    } catch {
      return fail(503, { fileError: 'unavailable' });
    }
  },
  send: async (event) => {
    const payment = await own(event);
    if (!OPEN.includes(payment.status)) redirect(303, `/pay/${payment.id}/sent`);
    const form = await event.request.formData();
    const result = await sendReceipt({ payment, clientId: String(event.locals.client?.clientId), form, origin: event.url.origin });
    if (!result.ok) return fail(400, { field: result.field });
    redirect(303, `/pay/${payment.id}/sent${result.mailed ? '' : '?mail=0'}`);
  }
};
