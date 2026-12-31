// Client booking (/book) with the secret key (rule 22): free times, «booking closed» details and the booking.
// Only what the page needs leaves this file: no other client's name, phone or topic.
import business from '#config/business.js';
import { DbError } from './errors.js';
import { rpc, serverDb } from './connection.js';

/** Can this WhatsApp number book now? */
export async function canBook(whatsapp) {
  const r = await rpc(serverDb(), 'can_book', { p_whatsapp: whatsapp });
  return Boolean(r?.allowed);
}

/**
 * The unpaid (or «not found») consultation that closes booking: day, full minutes, amount, payment code.
 * @returns {Promise<{ paymentId: string, startsAt: string, minutes: number, amount: number, paymentCode: string, status: string } | null>}
 */
export async function lockDetails(whatsapp) {
  const db = serverDb();
  const { data: client, error } = await db.from('clients').select('id').eq('whatsapp', whatsapp).maybeSingle();
  if (error) throw new DbError('UNAVAILABLE');
  if (!client) return null;
  const { data, error: e2 } = await db.from('payments')
    .select('id, amount, payment_code, status, consultations(starts_at, price_per_minute)')
    .eq('client_id', client.id).in('status', ['unpaid', 'pending', 'rejected']).order('created_at').limit(1).maybeSingle();
  if (e2) throw new DbError('UNAVAILABLE');
  if (!data) return null;
  const price = data.consultations?.price_per_minute || business.pricePerMinute;
  return { paymentId: data.id, startsAt: data.consultations?.starts_at ?? '', minutes: Math.floor(data.amount / price), amount: data.amount, paymentCode: data.payment_code, status: data.status };
}

/**
 * Books a time. The database checks again: schedule, too soon / too far, overlaps, unpaid consultations.
 * @param {{ name: string, whatsapp: string, problem: string, startsAt: Date, minutes: number, agreementVersion: number }} b
 * @returns {Promise<{ consultationId: string, clientId: string }>}
 */
export async function bookConsultation(b) {
  const rows = await rpc(serverDb(), 'book_consultation', {
    p_name: b.name, p_whatsapp: b.whatsapp, p_problem: b.problem, p_starts_at: b.startsAt.toISOString(),
    p_duration: b.minutes, p_price_per_minute: business.pricePerMinute, p_agreement_version: b.agreementVersion,
    p_room_code_digits: business.roomCodeDigits
  });
  const row = Array.isArray(rows) ? rows[0] : rows;
  return { consultationId: row.consultation_id, clientId: row.client_id };
}
