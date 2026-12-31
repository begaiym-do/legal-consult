// Payment page: what the client sends with the receipt. Error codes are i18n keys «pay.error.*», with the
// field they belong to. The database checks again (submit_receipt: the payment is the client's, status, date).
import { z } from 'zod';
import business from '#config/business.js';
import { siteDay } from '#lib/logic/site-time.js';
import { openToken, sealToken } from '../auth/tokens.js';
import { safeName } from '../files/upload-form.js';

const UPLOAD_PURPOSE = 'receipt-upload';
// The storage keeps a one-time upload link for two hours
const UPLOAD_SECONDS = 2 * 3600;

/** A sealed note «this upload belongs to this payment», so the browser cannot point at another file. */
export const sealUpload = (paymentId, name) => sealToken(UPLOAD_PURPOSE, { p: paymentId, n: name }, UPLOAD_SECONDS);

/** @returns {string | null} the upload name, when the note is genuine and for this payment */
export function openUpload(token, paymentId) {
  const data = openToken(UPLOAD_PURPOSE, token);
  return data && data.p === paymentId && typeof data.n === 'string' ? data.n : null;
}

/** Before the upload link: the file the browser is about to send must fit. */
export function checkFileInfo(size, type) {
  if (!(Number(size) > 0)) return 'empty';
  if (Number(size) > business.receiptMaxMb * 1024 * 1024) return 'tooBig';
  if (!['image/jpeg', 'image/png', 'application/pdf'].includes(String(type))) return 'type';
  return null;
}

const schema = (consultationDay, today) => z.object({
  upload: z.string().min(1, 'file'),
  fileName: z.string().transform((v) => safeName(v)),
  amount: z.string().transform((v) => Number(String(v).replace(/[\s\u00a0]/g, '')))
    .refine((n) => Number.isInteger(n) && n > 0 && n <= business.transferMaxAmount, 'amount'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date').refine((d) => d >= consultationDay && d <= today, 'date'),
  comment: z.string().trim().max(business.receiptCommentMaxLength, 'comment')
});

/**
 * @param {FormData} form
 * @param {{ startsAt: string }} consultation
 * @param {Date} [now]
 * @returns {{ ok: true, data: { upload: string, fileName: string, amount: number, date: string, comment: string } } | { ok: false, field: string }}
 */
export function parseReceiptForm(form, consultation, now = new Date()) {
  const get = (k) => String(form.get(k) ?? '');
  const r = schema(siteDay(new Date(consultation.startsAt)), siteDay(now)).safeParse({
    upload: get('upload'), fileName: get('fileName'), amount: get('amount'), date: get('date'), comment: get('comment')
  });
  if (r.success) return { ok: true, data: r.data };
  return { ok: false, field: String(r.error.issues[0]?.message ?? 'form') };
}
