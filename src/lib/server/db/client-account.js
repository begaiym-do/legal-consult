// The client's personal cabinet (ClientAccount). Server only, secret key: every query is limited by the
// client_id of the session, so a client never sees another client's consultation or receipt.
import { serverDb } from './connection.js';
import { DbError, fromPostgres } from './errors.js';
import { receiptLink } from './payments.js';

const FIELDS = 'id, starts_at, duration_minutes, billed_minutes, topic, doc_url, status, room_slug, '
  + 'payment:payments (id, amount, payment_code, status, receipt_path), summary:consultation_summaries (status), '
  + 'docs:client_documents (count)';

const one = (v) => /** @type {any} */ (Array.isArray(v) ? v[0] : v);

/** Name and WhatsApp for «Мои данные». */
export async function clientProfile(clientId) {
  const { data, error } = await serverDb().from('clients').select('name, whatsapp').eq('id', clientId).maybeSingle();
  if (error) throw fromPostgres(error);
  return data ? { name: data.name, whatsapp: data.whatsapp } : null;
}

/**
 * All consultations of this client, newest first, each with its payment (none before the consultation ends).
 * summarySent: the lawyer sent the summary (the «Конспект» button opens the room page); documents: how many the client uploaded.
 * @returns {Promise<{ id: string, startsAt: string, minutes: number, topic: string | null, docUrl: string | null, status: string,
 *   slug: string, summarySent: boolean, documents: number,
 *   payment: null | { id: string, amount: number, code: string, status: string, hasReceipt: boolean } }[]>}
 */
export async function clientConsultations(clientId) {
  const { data, error } = await serverDb().from('consultations').select(FIELDS)
    .eq('client_id', clientId).order('starts_at', { ascending: false }).limit(200);
  if (error) throw fromPostgres(error);
  return (data ?? []).map((c) => {
    const p = one(c.payment);
    return {
      id: c.id, startsAt: c.starts_at, minutes: c.billed_minutes ?? c.duration_minutes, topic: c.topic, docUrl: c.doc_url, status: c.status,
      slug: c.room_slug, summarySent: one(c.summary)?.status === 'sent' && c.status === 'ended', documents: Number(one(c.docs)?.count ?? 0),
      payment: p ? { id: p.id, amount: p.amount, code: p.payment_code, status: p.status, hasReceipt: Boolean(p.receipt_path) } : null
    };
  });
}

/** One-minute link to the client's own receipt. */
export async function clientReceiptLink(clientId, paymentId) {
  const db = serverDb();
  const { data, error } = await db.from('payments').select('id').eq('id', paymentId).eq('client_id', clientId).maybeSingle();
  if (error) throw fromPostgres(error);
  if (!data) throw new DbError('NOT_FOUND');
  return receiptLink(db, paymentId);
}

/** One consultation of this client that is still ahead (for «Мои документы»), or null. */
export async function clientUpcoming(clientId, id) {
  const { data, error } = await serverDb().from('consultations').select('id, starts_at, topic, status')
    .eq('id', id).eq('client_id', clientId).in('status', ['scheduled', 'waiting']).maybeSingle();
  if (error) throw fromPostgres(error);
  return data ? { id: data.id, startsAt: data.starts_at, topic: data.topic } : null;
}
