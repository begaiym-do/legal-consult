// Consents (spec 4.9): append-only, with the version of the text. Server, secret key.
import { serverDb } from './connection.js';
import { DbError, fromPostgres } from './errors.js';

/**
 * @param {string} clientId
 * @param {'agreement' | 'privacy' | 'ai_text' | 'transcript'} kind
 * @param {number} version
 * @param {string | null} [consultationId]
 */
export async function recordConsent(clientId, kind, version, consultationId = null) {
  if (!Number.isInteger(version) || version < 1) throw new DbError('BAD_INPUT');
  const { error } = await serverDb().from('consents')
    .insert({ client_id: clientId, kind, version, consultation_id: consultationId });
  if (error) throw fromPostgres(error);
}
