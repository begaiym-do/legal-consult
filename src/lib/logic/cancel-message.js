// Text of the «консультация отменена» WhatsApp message. One function for the server (the message that is
// sent) and the cabinet (the preview while the lawyer types the reason), so both always say the same.
import { formatDate, formatTime } from './format.js';

/** Longest reason the database keeps (consultations.cancel_reason). */
export const CANCEL_REASON_MAX = 300;

/**
 * @param {(key: string, params?: Record<string, unknown>) => string} t translate
 * @param {{ startsAt: string | Date, reason: string, origin: string, lang: string }} c
 */
export function cancelText(t, { startsAt, reason, origin, lang }) {
  const at = new Date(startsAt);
  const clean = String(reason ?? '').trim().slice(0, CANCEL_REASON_MAX);
  const params = { date: formatDate(at, lang), time: formatTime(at, lang), reason: clean, url: `${origin}/book` };
  return t(clean ? 'consultations.message.cancel' : 'consultations.message.cancelNoReason', params);
}
