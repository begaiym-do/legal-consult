// The client's full story and the helper's answers at booking (consultation_intake). Server, secret key.
import { serverDb } from './connection.js';
import { fromPostgres } from './errors.js';

/**
 * @param {{ consultationId: string, story: string, shortVersion?: string | null, answers?: { q: string, a: string }[], topic?: string | null }} i
 */
export async function saveIntake(i) {
  const { error } = await serverDb().from('consultation_intake').insert({
    consultation_id: i.consultationId, full_story: i.story, short_version: i.shortVersion || null,
    answers: i.answers ?? [], topic: i.topic || null
  });
  if (error) throw fromPostgres(error);
}
