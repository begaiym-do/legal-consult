// Settings → Связь (CabinetSettings): which choices to offer and how a choice maps to the settings.
// Only services connected at setup are offered; with none connected all are shown, so the choice is
// ready when a service is added. Pure, tested; used by the page and checked again by the server.

export const PROVIDERS = ['daily', 'whereby'];
export const BACKUP_CHANNELS = ['audio', 'video_backup', 'whatsapp'];
export const SUGGEST_SECONDS = { min: 5, max: 600 };

/** @param {string[]} connected */
const offered = (connected) => (connected.length ? PROVIDERS.filter((p) => connected.includes(p)) : PROVIDERS);

/**
 * Main way: video through each service, or audio only through the first one.
 * @param {string[]} connected
 * @returns {{ value: string, provider: string, channel: 'video' | 'audio' }[]}
 */
export function mainOptions(connected) {
  const list = offered(connected);
  return [
    ...list.map((provider) => ({ value: `${provider}:video`, provider, channel: /** @type {const} */ ('video') })),
    { value: `${list[0]}:audio`, provider: list[0], channel: /** @type {const} */ ('audio') }
  ];
}

/** The other service, if it is offered. @param {string} main @param {string[]} connected */
export function otherProvider(main, connected) {
  return offered(connected).find((p) => p !== main) ?? null;
}

/**
 * Backup way: audio, the other video service (only if there is one), WhatsApp.
 * @param {string} main @param {string[]} connected
 */
export function backupOptions(main, connected) {
  return BACKUP_CHANNELS.filter((c) => c !== 'video_backup' || otherProvider(main, connected) !== null);
}

/** Current settings → the chosen main option. @param {{ videoProvider: string, defaultChannel: string }} s */
export function mainValue(s) {
  return `${s.videoProvider}:${s.defaultChannel === 'audio' ? 'audio' : 'video'}`;
}

/**
 * The form → settings, or an error key. Never trusts the page.
 * @param {{ main: string, backup: string, suggestAudio: boolean, seconds: string | number, offerWhatsapp: boolean }} f
 * @param {string[]} connected
 */
export function parseConnection(f, connected) {
  const main = mainOptions(connected).find((o) => o.value === f.main);
  if (!main) return { ok: false, error: 'connection.error.main' };
  if (!backupOptions(main.provider, connected).includes(f.backup)) return { ok: false, error: 'connection.error.backup' };
  const seconds = Number(f.seconds);
  if (!Number.isInteger(seconds) || seconds < SUGGEST_SECONDS.min || seconds > SUGGEST_SECONDS.max) {
    return { ok: false, error: 'connection.error.seconds' };
  }
  return {
    ok: true,
    settings: {
      videoProvider: main.provider,
      backupProvider: otherProvider(main.provider, connected) ?? PROVIDERS.find((p) => p !== main.provider) ?? null,
      defaultChannel: main.channel,
      backupChannel: f.backup,
      suggestAudio: Boolean(f.suggestAudio),
      suggestAudioAfterSeconds: seconds,
      offerWhatsapp: Boolean(f.offerWhatsapp)
    }
  };
}
