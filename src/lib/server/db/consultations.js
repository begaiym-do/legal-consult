// Lawyer's consultations (spec 3.6, CabinetMain). Always with the lawyer's own client (event.locals.supabase),
// so the database checks AAL2 and the lawyer role itself (RLS, require_lawyer).
import business from '#config/business.js';
import { DbError } from './errors.js';
import { rpc } from './connection.js';

const COLUMNS = 'id, starts_at, duration_minutes, topic, status, room_slug, channel, doc_url, booked_by, clients(name, whatsapp)';
const PAST_LIMIT = 20;

/** @param {any} row */
const toItem = (row) => ({
  id: row.id,
  startsAt: row.starts_at,
  minutes: row.duration_minutes,
  topic: row.topic ?? '',
  status: row.status,
  slug: row.room_slug,
  channel: row.channel,
  docUrl: row.doc_url,
  bookedBy: row.booked_by,
  client: { name: row.clients?.name ?? '', whatsapp: row.clients?.whatsapp ?? '' }
});

async function select(query) {
  const { data, error } = await query;
  if (error) throw new DbError('UNAVAILABLE');
  return (data ?? []).map(toItem);
}

/**
 * Upcoming (scheduled, waiting, live — soonest first) and past (ended — latest first).
 * @param {import('@supabase/supabase-js').SupabaseClient} sb
 */
export async function listConsultations(sb) {
  const [upcoming, past] = await Promise.all([
    select(sb.from('consultations').select(COLUMNS).in('status', ['scheduled', 'waiting', 'live']).order('starts_at')),
    select(sb.from('consultations').select(COLUMNS).eq('status', 'ended').order('starts_at', { ascending: false }).limit(PAST_LIMIT))
  ]);
  return { upcoming, past };
}

/** One consultation, or null. */
export async function getConsultation(sb, id) {
  const { data, error } = await sb.from('consultations').select(COLUMNS).eq('id', id).maybeSingle();
  if (error) throw new DbError('UNAVAILABLE');
  return data ? toItem(data) : null;
}

/** Connection settings for the hint under «Как проводим». null if the settings are not loaded yet. */
export async function connectionSettings(sb) {
  const { data, error } = await sb.from('lawyer_settings').select('video_provider, backup_provider, default_channel').maybeSingle();
  if (error || !data) return null;
  return { videoProvider: data.video_provider, backupProvider: data.backup_provider, defaultChannel: data.default_channel };
}

/**
 * Lawyer creates a consultation. The room code is returned once (only its hash is stored).
 * @param {{ name: string, whatsapp: string, startsAt: Date, minutes: number, topic: string, docUrl: string, channel: string | null }} c
 * @returns {Promise<{ id: string, slug: string, code: string }>}
 */
export async function createConsultation(sb, c) {
  const rows = await rpc(sb, 'create_consultation', {
    p_name: c.name, p_whatsapp: c.whatsapp, p_starts_at: c.startsAt.toISOString(), p_duration: c.minutes,
    p_topic: c.topic, p_doc_url: c.docUrl, p_channel: c.channel,
    p_price_per_minute: business.pricePerMinute, p_room_code_digits: business.roomCodeDigits
  });
  const row = Array.isArray(rows) ? rows[0] : rows;
  return { id: row.consultation_id, slug: row.room_slug, code: row.room_code };
}

/** New room code for «Отправить в WhatsApp»: the old one stops working. */
export const resetRoomCode = (sb, id) => rpc(sb, 'reset_room_code', { p_id: id, p_room_code_digits: business.roomCodeDigits });
