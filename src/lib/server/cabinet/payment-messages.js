// Ready WhatsApp texts of Cabinet → Payments: the reminder (PaymentsUnpaid), «not found» (PaymentsReject)
// and «payment confirmed». Texts are in features/payments/i18n; sending goes only through server/messaging (rule 16).
import { textLang, translate } from '#lib/i18n/translate.js';
import { formatDate, formatMoney, formatPaymentCode } from '#lib/logic/format.js';
import { prepareWhatsapp } from '../messaging/index.js';

/** @param {string} name */
const firstName = (name) => name.trim().split(/\s+/)[0] ?? name;

/**
 * The text before the lawyer edits it.
 * @param {'remind' | 'reject' | 'paid'} kind
 * @param {{ payment: import('../db/payments.js').LawyerPayment, origin: string, lang: string }} c
 */
export function paymentText(kind, { payment, origin, lang: wanted }) {
  const key = `payments.message.${kind}`;
  const lang = textLang(wanted, key);
  return translate(lang, key, {
    name: firstName(payment.client.name),
    date: formatDate(new Date(payment.consultation.startsAt), lang),
    amount: formatMoney(payment.amount),
    code: formatPaymentCode(payment.code),
    payUrl: `${origin}/pay/${payment.id}`,
    bookUrl: `${origin}/book`
  });
}

/**
 * A wa.me link with the text (the lawyer's own text when they changed it).
 * @param {import('../db/payments.js').LawyerPayment} payment @param {string} text
 */
export const paymentMessage = (payment, text) => prepareWhatsapp({ to: payment.client.whatsapp, text });
