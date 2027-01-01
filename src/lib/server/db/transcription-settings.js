// Settings → Связь → «Расшифровка разговора»: none (not offered, rooms as before) · off (the lawyer switches it on)
// · on (from the start). Read and saved with the lawyer's own token (RLS).
import { DbError, fromPostgres } from './errors.js';

export const TRANSCRIPTION_STARTS = ['none', 'off', 'on'];

/** @param {import('@supabase/supabase-js').SupabaseClient} db @returns {Promise<string>} */
export async function readTranscriptionStart(db) {
  const { data, error } = await db.from('lawyer_settings').select('transcription_start').maybeSingle();
  if (error || !data) return 'none';
  return TRANSCRIPTION_STARTS.includes(data.transcription_start) ? data.transcription_start : 'none';
}

/** @param {import('@supabase/supabase-js').SupabaseClient} sb lawyer's client @param {string} value */
export async function saveTranscriptionStart(sb, value) {
  if (!TRANSCRIPTION_STARTS.includes(value)) throw new DbError('BAD_INPUT');
  const { data, error } = await sb.from('lawyer_settings').update({ transcription_start: value }).eq('id', true).select('id');
  if (error) throw fromPostgres(error);
  if (!data?.length) throw new DbError('UNAVAILABLE');
}
