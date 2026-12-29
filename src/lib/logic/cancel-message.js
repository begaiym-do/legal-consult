// Text of the «консультация отменена» WhatsApp message. One function for the server (the message that is
// sent) and the cabinet (the preview while the lawyer types the reason), so both always say the same.
import { textLang } from '#lib/i18n/translate.js';
import { formatDate, formatTime } from './format.js';

/** Longest reason the database keeps (consultations.cancel_reason). */
export const CANCEL_REASON_MAX = 300;

/**
 * The text and its dates are in one language (textLang): Russian while the Kyrgyz text is not written.
 * @param {(lang: string, key: string, params?: Record<string, string | number>) => string} translate
 * @param {{ startsAt: string | Date, reason: string, origin: string, lang: string }} c
 */
export function cancelText(translate, { startsAt, reason, origin, lang: wanted }) {
  const at = new Date(startsAt);
  const clean = String(reason ?? '').trim().slice(0, CANCEL_REASON_MAX);
  const key = clean ? 'consultations.message.cancel' : 'consultations.message.cancelNoReason';
  const lang = textLang(wanted, key);
  return translate(lang, key, { date: formatDate(at, lang), time: formatTime(at, lang), reason: clean, url: `${origin}/book` });
}
