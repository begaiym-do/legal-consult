// The client presses «Отправить квитанцию адвокату»: check the form and the uploaded file, keep a clean copy,
// mark the payment «on check», then the letter with the receipt to the lawyer. The letter may fail: the
// receipt is kept anyway and the lawyer sees it in Платежи.
import business from '#config/business.js';
import { cleanFile } from '../files/clean.js';
import { sniffType } from '../files/sniff.js';
import { sendMail } from '../email.js';
import { clientContact, lawyerEmail, readIncoming, removeIncoming, submitReceipt } from '../db/client-payments.js';
import { buildReceiptLetter } from './receipt-letter.js';
import { openUpload, parseReceiptForm } from './receipt-form.js';

// Database codes that belong to a field of the form
const DB_FIELDS = { BAD_TRANSFER_DATE: 'date', AMOUNT_REQUIRED: 'amount', RECEIPT_REQUIRED: 'file', ALREADY_SUBMITTED: 'sent' };

/**
 * @param {{ payment: NonNullable<Awaited<ReturnType<typeof import('../db/client-payments.js').clientPayment>>>,
 *   clientId: string, form: FormData, origin: string }} r
 * @returns {Promise<{ ok: true, mailed: boolean } | { ok: false, field: string }>}
 */
export async function sendReceipt({ payment, clientId, form, origin }) {
  const parsed = parseReceiptForm(form, payment.consultation);
  if (!parsed.ok) return parsed;
  const name = openUpload(parsed.data.upload, payment.id);
  if (!name) return { ok: false, field: 'file' };
  const raw = await readIncoming(payment.id, name).catch(() => null);
  if (!raw?.length) return { ok: false, field: 'file' };
  if (raw.length > business.receiptMaxMb * 1024 * 1024) return { ok: false, field: 'tooBig' };
  const type = sniffType(raw);
  if (!type) return { ok: false, field: 'type' };
  let bytes;
  try {
    bytes = await cleanFile(raw, type);
  } catch {
    return { ok: false, field: 'broken' };
  }
  try {
    await submitReceipt({ payment, clientId, bytes, type, fileName: parsed.data.fileName, ...parsed.data });
  } catch (e) {
    return { ok: false, field: DB_FIELDS[e?.code] ?? 'unavailable' };
  }
  await removeIncoming(payment.id, name).catch(() => {});
  return { ok: true, mailed: await mailLawyer({ payment, clientId, origin, bytes, ...parsed.data }) };
}

async function mailLawyer({ payment, clientId, origin, bytes, fileName, amount, date, comment }) {
  try {
    const to = await lawyerEmail();
    if (!to) return false;
    const client = await clientContact(clientId);
    const letter = buildReceiptLetter({
      origin, payment, client, transfer: { amount, date, comment },
      file: { name: fileName, sizeBytes: bytes.length, base64: bytes.toString('base64') }
    });
    await sendMail({ to, ...letter });
    return true;
  } catch {
    return false;
  }
}
