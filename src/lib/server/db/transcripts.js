// The transcript's AI parts (stage 8b): marks, facts, the Kyrgyz translation, and what the client may read.
// Writes are a service task (secret key) after the lawyer's page sent a phrase; the lawyer reads with RLS.
import { fromPostgres } from './errors.js';
import { serverDb } from './connection.js';

/** @param {number} segmentId @param {Array<{ kind: string, text: string }>} marks */
export async function saveMarks(segmentId, marks) {
  const { error } = await serverDb().from('transcript_segments')
    .update({ marks, tags: [...new Set(marks.map((m) => m.kind))] }).eq('id', segmentId);
  if (error) throw fromPostgres(error);
}

/** @param {number} segmentId @param {string} translation */
export async function saveTranslation(segmentId, translation) {
  const { error } = await serverDb().from('transcript_segments').update({ translation }).eq('id', segmentId);
  if (error) throw fromPostgres(error);
}

// Facts of the conversation: the AI's marks map onto the table's kinds; an agreement is «other».
const FACT_KIND = { date: 'date', amount: 'amount' };

/** @param {string} consultationId @param {number} segmentId @param {string} text @param {string} [kind] */
export async function addFact(consultationId, segmentId, text, kind = 'other') {
  const { error } = await serverDb().from('consultation_facts')
    .insert({ consultation_id: consultationId, segment_id: segmentId, text, kind: FACT_KIND[kind] ?? 'other' });
  if (error) throw fromPostgres(error);
}

/** @param {any} db @param {string} consultationId @returns {Promise<Array<{ id: number, text: string }>>} */
export async function listFacts(db, consultationId) {
  const { data, error } = await db.from('consultation_facts').select('id, text')
    .eq('consultation_id', consultationId).order('id').limit(100);
  if (error) throw fromPostgres(error);
  return (data ?? []).map((f) => ({ id: Number(f.id), text: f.text }));
}

/** The client's choice under the subtitles (none · ky), or 'none' if it cannot be read. */
export async function captionLang(consultationId) {
  const { data } = await serverDb().from('consultations').select('caption_lang').eq('id', consultationId).maybeSingle();
  return data?.caption_lang === 'ky' ? 'ky' : 'none';
}

/** The client picks «Без перевода» or «Кыргызча» for their own consultation. */
export async function setCaptionLang(consultationId, clientId, lang) {
  const { error } = await serverDb().rpc('set_caption_lang', { p_id: consultationId, p_client_id: clientId, p_lang: lang });
  if (error) throw fromPostgres(error);
}

/**
 * The client's own transcript: the words and the translation, no marks (those are the lawyer's).
 * The caller has already checked the consultation is this client's (server/room/client-room.js).
 * @param {string} consultationId
 */
export async function clientTranscript(consultationId) {
  const { data, error } = await serverDb().from('transcript_segments').select('id, speaker, text, translation, started_ms')
    .eq('consultation_id', consultationId).order('started_ms').limit(2000);
  if (error) throw fromPostgres(error);
  return (data ?? []).map((s) => ({ id: Number(s.id), speaker: s.speaker, text: s.text, translation: s.translation ?? null, startedMs: s.started_ms }));
}
