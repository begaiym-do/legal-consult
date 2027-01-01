// Display strings shared by the rows, the check panel and the dialogs of Cabinet → Payments.
import { formatDate, formatMoney, formatPaymentCode, formatShortDate, formatTime } from '#lib/logic/format.js';

/**
 * @param {{ code: string, amount: number, client: { name: string }, consultation: { startsAt: string, minutes: number } }} p
 * @param {(key: string, params?: Record<string, any>) => string} t @param {string} lang
 */
export function rowView(p, t, lang) {
  const at = new Date(p.consultation.startsAt);
  return {
    code: formatPaymentCode(p.code),
    client: p.client.name,
    consultation: t('payments.row.consultation', { date: formatDate(at, lang), minutes: p.consultation.minutes }),
    due: formatMoney(p.amount),
    day: formatDate(at, lang),
    shortDay: formatShortDate(at, lang)
  };
}

/** «квитанция 7 дек, 16:12». @param {string | null} at */
export const receiptAt = (at, t, lang) => (at ? t('payments.row.receiptAt', { date: formatShortDate(new Date(at), lang), time: formatTime(new Date(at), lang) }) : '');
