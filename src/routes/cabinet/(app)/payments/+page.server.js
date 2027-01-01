// Cabinet → Payments (Payments, PaymentsReject, PaymentsUnpaid, PaymentsPhone). The lawyer checks the transfer in
// their own bank by the code and confirms here. Every change goes with the lawyer's own client, so RLS and
// require_lawyer() check it in the database too (rule 8). A link from the letter only opens the payment.
import { fail } from '@sveltejs/kit';
import business from '#config/business.js';
import { confirmPayment, getPayment, listPayments, markPaid, rejectPayment } from '#lib/server/db/payments.js';
import { paymentMessage, paymentText } from '#lib/server/cabinet/payment-messages.js';
import { DbError } from '#lib/server/db/errors.js';
import { PAYMENT_TABS, groupPayments, paymentTotals, tabOf } from '#lib/logic/payments.js';

const REASONS = ['not_received', 'amount_mismatch', 'no_code', 'other'];
const ID = /^[0-9a-f-]{36}$/i;
const dbFail = (e) => fail(e instanceof DbError ? (e.code === 'FORBIDDEN' ? 403 : 400) : 500, { error: e instanceof DbError ? e.code : 'UNAVAILABLE' });

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, url, depends }) {
  depends('cabinet:payments');
  let list = [];
  let loadError = null;
  try {
    list = locals.supabase ? await listPayments(locals.supabase) : [];
  } catch (e) {
    loadError = e instanceof DbError ? e.code : 'UNAVAILABLE';
  }
  const origin = url.origin;
  const lang = locals.lang;
  // texts before the lawyer edits them: «not found» for receipts, the reminder for the unpaid
  const items = list.map((p) => {
    if (p.status === 'pending') return { ...p, text: paymentText('reject', { payment: p, origin, lang }), reminderUrl: '' };
    if (p.status !== 'unpaid' && p.status !== 'rejected') return { ...p, text: '', reminderUrl: '' };
    const text = paymentText('remind', { payment: p, origin, lang });
    return { ...p, text, reminderUrl: paymentMessage(p, text).url };
  });
  const wanted = url.searchParams.get('p');
  const selected = wanted && ID.test(wanted) ? items.find((p) => p.id === wanted) ?? null : null;
  const askedTab = /** @type {any} */ (url.searchParams.get('tab'));
  const tab = selected ? tabOf(selected.status) : PAYMENT_TABS.includes(askedTab) ? askedTab : 'review';
  return {
    groups: groupPayments(items), totals: paymentTotals(list, new Date()), tab, loadError,
    selectedId: selected?.id ?? null,
    // the letter's «Подтвердить оплату»: the payment is opened and the button gets the focus, nothing is confirmed
    fromLetter: url.searchParams.get('confirm') === '1',
    missing: !!wanted && !selected,
    messageMax: business.paymentMessageMaxLength
  };
}

/** @param {FormData} form */
const idOf = (form) => {
  const id = String(form.get('id') ?? '');
  return ID.test(id) ? id : null;
};

/** @param {FormData} form */
const textOf = (form) => String(form.get('text') ?? '').trim().slice(0, business.paymentMessageMaxLength);

/**
 * Confirm or mark paid, then the ready message «payment received» for WhatsApp.
 * @param {'confirm' | 'markPaid'} kind
 */
const decide = (kind) => /** @type {import('./$types').Action} */ (async ({ request, locals, url }) => {
  const id = idOf(await request.formData());
  if (!id || !locals.supabase) return fail(400, { error: 'NOT_FOUND' });
  try {
    await (kind === 'confirm' ? confirmPayment : markPaid)(locals.supabase, id);
    const payment = await getPayment(locals.supabase, id);
    if (!payment) return { done: 'paid', id };
    const text = paymentText('paid', { payment, origin: url.origin, lang: locals.lang });
    return { done: 'paid', id, client: payment.client.name, message: paymentMessage(payment, text) };
  } catch (e) {
    return dbFail(e);
  }
});

/** @type {import('./$types').Actions} */
export const actions = {
  confirm: decide('confirm'),
  markPaid: decide('markPaid'),

  // «Платёж не найден»: the reason, and the message the lawyer sends. Their own words are also shown to the
  // client on the payment page; the unchanged ready text is not (the reason is shown there anyway).
  reject: async ({ request, locals, url }) => {
    const form = await request.formData();
    const id = idOf(form);
    const reason = String(form.get('reason') ?? '');
    const text = textOf(form);
    if (!id || !locals.supabase) return fail(400, { error: 'NOT_FOUND' });
    if (!REASONS.includes(reason)) return fail(400, { field: 'reason', id });
    if (!text) return fail(400, { field: 'text', id });
    try {
      const payment = await getPayment(locals.supabase, id);
      if (!payment) return fail(404, { error: 'NOT_FOUND' });
      const ready = paymentText('reject', { payment, origin: url.origin, lang: locals.lang });
      await rejectPayment(locals.supabase, id, reason, text === ready.trim() ? '' : text);
      return { done: 'rejected', id, client: payment.client.name, message: paymentMessage(payment, text) };
    } catch (e) {
      return dbFail(e);
    }
  },

  // «Напомнить в WhatsApp»: the ready text or the lawyer's own; nothing changes in the database.
  remind: async ({ request, locals }) => {
    const form = await request.formData();
    const id = idOf(form);
    const text = textOf(form);
    if (!id || !locals.supabase) return fail(400, { error: 'NOT_FOUND' });
    if (!text) return fail(400, { field: 'text', id });
    try {
      const payment = await getPayment(locals.supabase, id);
      if (!payment) return fail(404, { error: 'NOT_FOUND' });
      return { reminder: { id, text, message: paymentMessage(payment, text) } };
    } catch (e) {
      return dbFail(e);
    }
  }
};
