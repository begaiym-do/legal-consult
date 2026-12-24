// «Что подготовить» (prep_checklist) for one consultation. Server, secret key: the caller has already
// checked that the consultation belongs to the person (sealed booking token or the session).
import { serverDb } from './connection.js';
import { DbError, fromPostgres } from './errors.js';

/** @typedef {{ id: number, item: string, hint: string, itemKy: string, hintKy: string, done: boolean, byAi: boolean }} PrepItem */

const toItem = (r) => ({ id: r.id, item: r.item, hint: r.hint ?? '', itemKy: r.item_ky ?? '', hintKy: r.hint_ky ?? '', done: r.done, byAi: r.by_ai });

/** @returns {Promise<PrepItem[]>} */
export async function getChecklist(consultationId) {
  const { data, error } = await serverDb().from('prep_checklist')
    .select('id, item, hint, item_ky, hint_ky, done, by_ai').eq('consultation_id', consultationId).order('position');
  if (error) throw fromPostgres(error);
  return (data ?? []).map(toItem);
}

/**
 * Saves the AI list once (never twice for one consultation).
 * @param {string} consultationId
 * @param {{ ru: { title: string, hint: string }, ky: { title: string, hint: string } }[]} items
 */
export async function saveAiChecklist(consultationId, items) {
  const rows = items.map((x, position) => ({
    consultation_id: consultationId, item: x.ru.title, hint: x.ru.hint || null, item_ky: x.ky.title, hint_ky: x.ky.hint || null,
    by_ai: true, position
  }));
  const { error } = await serverDb().from('prep_checklist').insert(rows);
  if (error) throw fromPostgres(error);
  return getChecklist(consultationId);
}

/** Tick or untick an item of this consultation only. */
export async function tickItem(consultationId, id, done) {
  const { data, error } = await serverDb().from('prep_checklist').update({ done })
    .eq('id', id).eq('consultation_id', consultationId).select('id');
  if (error) throw fromPostgres(error);
  if (!data?.length) throw new DbError('NOT_FOUND');
}

/** Problem and topic of the consultation (for the list). */
export async function requestText(consultationId) {
  const db = serverDb();
  const [{ data: c }, { data: i }] = await Promise.all([
    db.from('consultations').select('problem, topic').eq('id', consultationId).maybeSingle(),
    db.from('consultation_intake').select('full_story, topic').eq('consultation_id', consultationId).maybeSingle()
  ]);
  return { problem: i?.full_story || c?.problem || '', topic: i?.topic || c?.topic || '' };
}
