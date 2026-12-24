// Settings → Связь (spec 3.3): the main and backup way, hints. Until the lawyer saves them the values
// come from config/business.js (the same values the database row was created with).
import business from '#config/business.js';
import { DbError, fromPostgres } from './errors.js';

const COLUMNS = 'video_provider, backup_provider, default_channel, backup_channel, suggest_audio, suggest_audio_after_seconds, offer_whatsapp';

/**
 * @typedef {{ videoProvider: string, backupProvider: string | null, defaultChannel: string, backupChannel: string,
 *   suggestAudio: boolean, suggestAudioAfterSeconds: number, offerWhatsapp: boolean }} ConnectionSettings
 */

/** @returns {ConnectionSettings} */
export const defaultConnection = () => ({ ...business.connection });

/**
 * Reads the settings with any client that may read them (the lawyer's or the server's).
 * @param {import('@supabase/supabase-js').SupabaseClient} db
 * @returns {Promise<ConnectionSettings>}
 */
export async function readConnection(db) {
  const { data, error } = await db.from('lawyer_settings').select(COLUMNS).maybeSingle();
  if (error || !data) return defaultConnection();
  return {
    videoProvider: data.video_provider, backupProvider: data.backup_provider, defaultChannel: data.default_channel,
    backupChannel: data.backup_channel, suggestAudio: data.suggest_audio,
    suggestAudioAfterSeconds: data.suggest_audio_after_seconds, offerWhatsapp: data.offer_whatsapp
  };
}

/**
 * The lawyer saves Settings → Связь. RLS lets only the lawyer update the row.
 * @param {import('@supabase/supabase-js').SupabaseClient} sb lawyer's client
 * @param {ConnectionSettings} v
 */
export async function saveConnection(sb, v) {
  const { data, error } = await sb.from('lawyer_settings').update({
    video_provider: v.videoProvider, backup_provider: v.backupProvider, default_channel: v.defaultChannel,
    backup_channel: v.backupChannel, suggest_audio: v.suggestAudio,
    suggest_audio_after_seconds: v.suggestAudioAfterSeconds, offer_whatsapp: v.offerWhatsapp
  }).eq('id', true).select('id');
  if (error) throw fromPostgres(error);
  if (!data?.length) throw new DbError('UNAVAILABLE');
}
