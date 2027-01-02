// Room state (spec 3.2) for the client (secret key, ALWAYS filtered by the client id from the session)
// and for the lawyer (own token: the database checks AAL2 and the lawyer role).
// Every answer carries the server time, so the timer is counted by the server clock.
import business from '#config/business.js';
import { DbError, fromPostgres } from './errors.js';
import { rpc, serverDb } from './connection.js';
import { readTranscriptionStart as transcriptionStart } from './transcription-settings.js';

const COLUMNS =
  'id, client_id, room_slug, topic, starts_at, duration_minutes, status, doc_url, channel, current_channel, ' +
  'started_at, ended_at, billed_minutes, amount, price_per_minute, transcription, caption_lang, clients(name, whatsapp), consultation_laws(id, title, url, added_at), ' +
  'consents(kind)';

/** @param {any} row */
function toState(row) {
  const laws = [...(row.consultation_laws ?? [])]
    .sort((a, b) => String(a.added_at).localeCompare(String(b.added_at)))
    .map((l) => ({ id: Number(l.id), title: String(l.title ?? ''), url: String(l.url) }));
  return {
    id: row.id,
    slug: row.room_slug,
    topic: row.topic ?? '',
    startsAt: row.starts_at,
    durationMinutes: row.duration_minutes,
    status: row.status,
    docUrl: row.doc_url ?? null,
    plannedChannel: row.channel ?? null,
    channel: row.current_channel ?? null,
    startedAt: row.started_at ?? null,
    endedAt: row.ended_at ?? null,
    billedMinutes: row.billed_minutes ?? null,
    amount: row.amount ?? null,
    pricePerMinute: row.price_per_minute,
    client: { name: row.clients?.name ?? '', whatsapp: row.clients?.whatsapp ?? '' },
    laws,
    // off · on · paused, and whether the client agreed to subtitles and transcription (consent 3)
    transcription: row.transcription ?? 'off',
    transcriptConsent: (row.consents ?? []).some((k) => k.kind === 'transcript'),
    // the client's choice under the subtitles: none · ky (AI translation)
    captionLang: row.caption_lang === 'ky' ? 'ky' : 'none',
    serverNow: new Date().toISOString()
  };
}

/**
 * The client's room by its link. null if the room is not this client's.
 * @param {string} slug @param {string} clientId
 */
export async function clientRoom(slug, clientId) {
  const { data, error } = await serverDb().from('consultations').select(COLUMNS)
    .eq('room_slug', slug).eq('client_id', clientId).maybeSingle();
  if (error) throw new DbError('UNAVAILABLE');
  if (!data || data.status === 'cancelled') return null;
  return { ...toState(data), transcriptionStart: await transcriptionStart(serverDb()) };
}

/** The client opened the waiting screen (scheduled → waiting). Harmless if already later. */
export async function markClientWaiting(consultationId) {
  await rpc(serverDb(), 'mark_client_waiting', { p_id: consultationId });
}

/** The client presses «Завершить». */
export async function endByClient(consultationId, clientId) {
  return rpc(serverDb(), 'end_consultation_by_client', {
    p_id: consultationId, p_client_id: clientId, p_payment_code_digits: business.paymentCodeDigits
  });
}

/**
 * The lawyer's room. null if there is no such consultation.
 * @param {import('@supabase/supabase-js').SupabaseClient} sb @param {string} id
 */
export async function lawyerRoom(sb, id) {
  const { data, error } = await sb.from('consultations').select(COLUMNS).eq('id', id).maybeSingle();
  if (error) throw new DbError('UNAVAILABLE');
  if (!data || data.status === 'cancelled') return null;
  return { ...toState(data), transcriptionStart: await transcriptionStart(sb) };
}

/** Lawyer enters: the timer starts. */
export const startRoom = (sb, id, channel) => rpc(sb, 'start_consultation', { p_id: id, p_channel: channel });

/** Lawyer presses «Завершить». */
export const endByLawyer = (sb, id) =>
  rpc(sb, 'end_consultation', { p_id: id, p_payment_code_digits: business.paymentCodeDigits });

/** Menu «Связь»: video ↔ backup ↔ audio ↔ WhatsApp. Written to the log by the database. */
export const switchChannel = (sb, id, to, reason) => rpc(sb, 'switch_channel', { p_id: id, p_to: to, p_reason: reason });

/** Document link added in the room (when the consultation had none). */
export async function setDocUrl(sb, id, url) {
  const { error } = await sb.from('consultations').update({ doc_url: url }).eq('id', id);
  if (error) throw new DbError('INVALID_DATA');
}

/** «Закон» → «Добавить». */
export async function addLaw(sb, id, title, url) {
  const { error } = await sb.from('consultation_laws').insert({ consultation_id: id, title, url });
  if (error) throw new DbError('INVALID_DATA');
}

/** Remove a law card. */
export async function removeLaw(sb, id, lawId) {
  const { error } = await sb.from('consultation_laws').delete().eq('id', lawId).eq('consultation_id', id);
  if (error) throw new DbError('INVALID_DATA');
}

/** The lawyer's switch «Расшифровка»: off · on · paused. «On» needs the client's consent 3. */
export const setTranscription = (sb, id, state) => rpc(sb, 'set_transcription', { p_id: id, p_state: state });

/** One finished phrase from the call; the database keeps it only while the transcription is on. */
export const addTranscriptSegment = (sb, id, speaker, text, startedMs) =>
  rpc(sb, 'add_transcript_segment', { p_id: id, p_speaker: speaker, p_text: text, p_started_ms: startedMs });

/** The transcript so far (the lawyer's RLS). */
export async function transcript(sb, id) {
  const { data, error } = await sb.from('transcript_segments').select('id, speaker, text, started_ms, marks')
    .eq('consultation_id', id).order('started_ms').limit(2000);
  if (error) throw fromPostgres(error);
  return (data ?? []).map((s) => ({ id: s.id, speaker: s.speaker, text: s.text, startedMs: s.started_ms, marks: Array.isArray(s.marks) ? s.marks : [] }));
}
