// The client's payment page (PayUpload → PaySent). Server only, secret key: every query is limited by the
// client_id of the session. The receipt goes straight from the browser to the private «receipts» bucket by a
// one-time upload link (a site function takes at most 4.5 MB), then the server checks it and keeps a clean copy.
import { randomUUID } from 'node:crypto';
import { fromRow } from '#lib/logic/requisites.js';
import { EXTENSIONS } from '../files/sniff.js';
import { rpc, serverDb } from './connection.js';
import { DbError, fromPostgres } from './errors.js';

const BUCKET = 'receipts';
const FIELDS = 'id, amount, payment_code, status, transfer_amount, transfer_date, client_comment, submitted_at, receipt_path, '
  + 'receipt_file_name, receipt_size_bytes, reject_reason, reject_note, '
  + 'consultation:consultations (id, starts_at, billed_minutes, price_per_minute, topic, doc_url)';

/** A raw upload waits here until the server has checked it. */
export const incomingPath = (paymentId, name) => `${paymentId}/incoming-${name}`;

/**
 * One payment of this client, or null.
 * @returns {Promise<null | { id: string, amount: number, code: string, status: string, transferAmount: number | null,
 *   transferDate: string | null, comment: string | null, submittedAt: string | null, receiptPath: string | null,
 *   fileName: string | null, sizeBytes: number | null, rejectReason: string | null, rejectNote: string | null,
 *   consultation: { id: string, startsAt: string, minutes: number, pricePerMinute: number, topic: string | null, docUrl: string | null } }>}
 */
export async function clientPayment(paymentId, clientId) {
  const { data, error } = await serverDb().from('payments').select(FIELDS).eq('id', paymentId).eq('client_id', clientId).maybeSingle();
  if (error) throw fromPostgres(error);
  if (!data) return null;
  const c = /** @type {any} */ (data.consultation);
  return {
    id: data.id, amount: data.amount, code: data.payment_code, status: data.status, transferAmount: data.transfer_amount,
    transferDate: data.transfer_date, comment: data.client_comment, submittedAt: data.submitted_at, receiptPath: data.receipt_path,
    fileName: data.receipt_file_name, sizeBytes: data.receipt_size_bytes, rejectReason: data.reject_reason, rejectNote: data.reject_note,
    consultation: {
      id: c.id, startsAt: c.starts_at, minutes: c.billed_minutes ?? 0, pricePerMinute: c.price_per_minute, topic: c.topic, docUrl: c.doc_url
    }
  };
}

/** The lawyer's requisites as they are now (the client always pays by the current ones). */
export async function currentRequisites() {
  return fromRow(await rpc(serverDb(), 'get_public_requisites'));
}

/** A one-time link for the browser to upload the receipt; valid for two hours (Supabase). */
export async function receiptUploadLink(paymentId) {
  const name = randomUUID();
  const { data, error } = await serverDb().storage.from(BUCKET).createSignedUploadUrl(incomingPath(paymentId, name));
  if (error || !data) throw new DbError('UNAVAILABLE');
  return { name, url: data.signedUrl };
}

/** The raw upload, or null when there is none (never uploaded, or already taken). */
export async function readIncoming(paymentId, name) {
  const { data, error } = await serverDb().storage.from(BUCKET).download(incomingPath(paymentId, name));
  if (error || !data) return null;
  return new Uint8Array(await data.arrayBuffer());
}

export async function removeIncoming(paymentId, name) {
  await serverDb().storage.from(BUCKET).remove([incomingPath(paymentId, name)]);
}

/**
 * Keeps the clean receipt and marks the payment «on check». A replaced receipt (after «not found») is removed.
 * @param {{ payment: { id: string, receiptPath: string | null }, clientId: string, bytes: Buffer,
 *   type: keyof typeof EXTENSIONS, fileName: string, amount: number, date: string, comment: string }} r
 * @returns {Promise<string>} the storage path
 */
export async function submitReceipt(r) {
  const db = serverDb();
  const path = `${r.payment.id}/${randomUUID()}.${EXTENSIONS[r.type]}`;
  const up = await db.storage.from(BUCKET).upload(path, r.bytes, { contentType: r.type, upsert: false });
  if (up.error) throw new DbError('UNAVAILABLE');
  try {
    await rpc(db, 'submit_receipt', {
      p_payment_id: r.payment.id, p_client_id: r.clientId, p_receipt_path: path, p_transfer_amount: r.amount,
      p_transfer_date: r.date, p_comment: r.comment, p_file_name: r.fileName, p_size_bytes: r.bytes.length
    });
  } catch (e) {
    await db.storage.from(BUCKET).remove([path]);
    throw e;
  }
  if (r.payment.receiptPath) await db.storage.from(BUCKET).remove([r.payment.receiptPath]);
  return path;
}

/** Name and WhatsApp of the client, for the letter to the lawyer. */
export async function clientContact(clientId) {
  const { data, error } = await serverDb().from('clients').select('name, whatsapp').eq('id', clientId).maybeSingle();
  if (error) throw fromPostgres(error);
  return { name: data?.name ?? '', whatsapp: data?.whatsapp ?? '' };
}

/** @returns {Promise<string | null>} */
export const lawyerEmail = () => rpc(serverDb(), 'lawyer_notify_email');

/** The oldest payment of this client that is still to pay (unpaid or «not found»), for the personal cabinet. */
export async function openPayment(clientId) {
  const { data, error } = await serverDb().from('payments').select('id, amount, status')
    .eq('client_id', clientId).in('status', ['unpaid', 'rejected']).order('created_at').limit(1).maybeSingle();
  if (error) throw fromPostgres(error);
  return data ? { id: data.id, amount: data.amount, status: data.status } : null;
}
