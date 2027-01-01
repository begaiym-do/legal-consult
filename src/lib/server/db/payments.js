// Cabinet → Payments. Every call goes with the lawyer's own client (locals.supabase): RLS lets only the lawyer
// read payments and receipts, and the functions check require_lawyer() again (rule 8). The site never sees a bank.
import { rpc } from './connection.js';
import { DbError, fromPostgres } from './errors.js';

const BUCKET = 'receipts';
const LINK_SECONDS = 60;
const FIELDS = 'id, amount, payment_code, status, transfer_amount, transfer_date, client_comment, submitted_at, decided_at, '
  + 'receipt_path, receipt_file_name, receipt_size_bytes, reject_reason, reject_note, created_at, '
  + 'client:clients (id, name, whatsapp), consultation:consultations (id, starts_at, billed_minutes, price_per_minute, topic)';
// a lawyer working alone: the newest payments are enough for the page
const LIST_LIMIT = 500;

/** @param {any} row */
export function fromPaymentRow(row) {
  const c = row.consultation ?? {};
  return {
    id: row.id, amount: row.amount, code: row.payment_code, status: row.status,
    transferAmount: row.transfer_amount, transferDate: row.transfer_date, comment: row.client_comment,
    submittedAt: row.submitted_at, decidedAt: row.decided_at, createdAt: row.created_at,
    hasReceipt: !!row.receipt_path, fileName: row.receipt_file_name, sizeBytes: row.receipt_size_bytes,
    rejectReason: row.reject_reason, rejectNote: row.reject_note,
    client: { id: row.client?.id, name: row.client?.name ?? '', whatsapp: row.client?.whatsapp ?? '' },
    consultation: { id: c.id, startsAt: c.starts_at, minutes: c.billed_minutes ?? 0, pricePerMinute: c.price_per_minute, topic: c.topic }
  };
}

/** @typedef {ReturnType<typeof fromPaymentRow>} LawyerPayment */

/** @param {import('@supabase/supabase-js').SupabaseClient} db */
export async function listPayments(db) {
  const { data, error } = await db.from('payments').select(FIELDS).order('created_at', { ascending: false }).limit(LIST_LIMIT);
  if (error) throw fromPostgres(error);
  return (data ?? []).map(fromPaymentRow);
}

/** One payment, or null. @param {import('@supabase/supabase-js').SupabaseClient} db @param {string} id */
export async function getPayment(db, id) {
  const { data, error } = await db.from('payments').select(FIELDS).eq('id', id).maybeSingle();
  if (error) throw fromPostgres(error);
  return data ? fromPaymentRow(data) : null;
}

/** How many receipts wait for the lawyer (the badge next to «Платежи»). */
export async function pendingCount(db) {
  const { count, error } = await db.from('payments').select('id', { count: 'exact', head: true }).eq('status', 'pending');
  if (error) throw fromPostgres(error);
  return count ?? 0;
}

/** A one-minute link to the receipt (PDF as a download). */
export async function receiptLink(db, id) {
  const { data, error } = await db.from('payments').select('receipt_path, receipt_file_name').eq('id', id).maybeSingle();
  if (error) throw fromPostgres(error);
  if (!data?.receipt_path) throw new DbError('NOT_FOUND');
  const download = data.receipt_path.endsWith('.pdf') ? (data.receipt_file_name ?? 'receipt.pdf') : undefined;
  const signed = await db.storage.from(BUCKET).createSignedUrl(data.receipt_path, LINK_SECONDS, download ? { download } : undefined);
  if (signed.error || !signed.data) throw new DbError('UNAVAILABLE');
  return signed.data.signedUrl;
}

/** «Деньги поступили — подтвердить»: the client can book again. */
export const confirmPayment = (db, id) => rpc(db, 'confirm_payment', { p_id: id });

/** «Деньги пришли без квитанции — отметить оплату». */
export const markPaid = (db, id) => rpc(db, 'mark_paid_without_receipt', { p_id: id });

/** «Платёж не найден»: the reason, and a note the client sees on the payment page. */
export const rejectPayment = (db, id, reason, note) => rpc(db, 'reject_payment', { p_id: id, p_reason: reason, p_note: note ?? '' });
