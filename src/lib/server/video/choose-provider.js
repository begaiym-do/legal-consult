// Which way to hold a consultation (spec 3.3): «Как проводим» of the consultation first, then the
// lawyer's settings, then the default from config/business.js. Pure, tested.
import business from '#config/business.js';

export const CHANNELS = ['video', 'video_backup', 'audio', 'whatsapp'];

/**
 * @param {string | null | undefined} consultationChannel
 * @param {{ defaultChannel?: string | null } | null | undefined} settings
 */
export function chooseChannel(consultationChannel, settings) {
  for (const c of [consultationChannel, settings?.defaultChannel, business.connection.defaultChannel]) {
    if (c && CHANNELS.includes(c)) return c;
  }
  return 'video';
}

/**
 * Video service behind a channel: video → main, video_backup → backup, audio → main without cameras,
 * whatsapp → none (the lawyer calls in WhatsApp; the timer and the document stay on the site).
 * @param {string} channel
 * @param {{ videoProvider?: string | null, backupProvider?: string | null } | null | undefined} settings
 * @returns {string | null}
 */
export function providerFor(channel, settings) {
  const main = settings?.videoProvider ?? business.connection.videoProvider;
  const backup = settings?.backupProvider ?? business.connection.backupProvider;
  if (channel === 'whatsapp') return null;
  if (channel === 'video_backup') return backup ?? main;
  return main;
}
