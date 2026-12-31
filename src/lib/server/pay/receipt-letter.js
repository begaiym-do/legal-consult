// Letter to the lawyer with the receipt (PayEmail). Both buttons only open the payment in the cabinet:
// confirming needs the password and the authenticator code (spec 3.4.8). The receipt itself is attached.
import site from '#config/site.js';
import { translate } from '#lib/i18n/translate.js';
import { formatDate, formatFileSize, formatMoney, formatNumericDate, formatPaymentCode, formatPhone, formatTime } from '#lib/logic/format.js';
import { fill, mailText } from '../email.js';
import template from '../email-templates/receipt.html?raw';

// The lawyer's cabinet is in Russian.
const LANG = 'ru';

/** Where the payment opens in the cabinet. */
export const paymentUrl = (origin, paymentId, confirm = false) =>
  `${origin}/cabinet/payments?p=${encodeURIComponent(paymentId)}${confirm ? '&confirm=1' : ''}`;

/**
 * @param {{ origin: string, payment: { id: string, amount: number, code: string,
 *   consultation: { startsAt: string, minutes: number, pricePerMinute: number, topic: string | null } },
 *   client: { name: string, whatsapp: string }, transfer: { amount: number, date: string, comment: string },
 *   file: { name: string, sizeBytes: number, base64: string } }} r
 */
export function buildReceiptLetter({ origin, payment, client, transfer, file }) {
  const m = (key, params) => mailText(LANG, `mail.receipt.${key}`, params);
  const at = new Date(payment.consultation.startsAt);
  const units = ['b', 'kb', 'mb'].map((u) => translate(LANG, `ui.size.${u}`));
  const match = transfer.amount === payment.amount ? m('match') : m('mismatch');
  const values = {
    lang: LANG, siteName: site.name[LANG], subject: m('title', { amount: formatMoney(payment.amount), code: formatPaymentCode(payment.code), client: client.name }),
    lead: m('lead'), codeLabel: m('code'), code: formatPaymentCode(payment.code),
    clientLabel: m('client'), client: [client.name, formatPhone(client.whatsapp)].filter(Boolean).join(' · '),
    consultationLabel: m('consultation'),
    consultation: [`${formatDate(at, LANG)}, ${formatTime(at, LANG)}`, payment.consultation.topic].filter(Boolean).join(' · '),
    minutesLabel: m('minutes'), minutes: m('minutesValue', { minutes: payment.consultation.minutes, price: formatMoney(payment.consultation.pricePerMinute) }),
    amountLabel: m('amount'), amounts: `${formatMoney(payment.amount)} / ${formatMoney(transfer.amount)} · ${match}`,
    dateLabel: m('date'), date: formatNumericDate(transfer.date),
    commentLabel: m('comment'), comment: transfer.comment || m('noComment'),
    file: file.name, fileMeta: m('attached', { size: formatFileSize(file.sizeBytes, LANG, units) }),
    confirmButton: m('confirm'), confirmUrl: paymentUrl(origin, payment.id, true),
    openButton: m('open'), openUrl: paymentUrl(origin, payment.id), footer: m('footer')
  };
  values.title = values.subject;
  const text = [values.subject, values.lead,
    ...[['codeLabel', 'code'], ['clientLabel', 'client'], ['consultationLabel', 'consultation'], ['minutesLabel', 'minutes'],
      ['amountLabel', 'amounts'], ['dateLabel', 'date'], ['commentLabel', 'comment']].map(([l, v]) => `${values[l]}: ${values[v]}`),
    `${values.file} · ${values.fileMeta}`, `${values.openButton}: ${values.openUrl}`, values.footer].join('\n');
  return {
    lang: LANG, subject: values.subject, html: fill(template, values), text,
    attachments: [{ filename: file.name, content: file.base64 }]
  };
}
