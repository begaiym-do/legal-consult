// «Видео на сайте · Daily», «Только звук»… for a channel. Provider names are one source: consultations.providerName.*.

/**
 * @param {string | null} channel
 * @param {{ main: string | null, backup: string | null }} connection
 * @param {(key: string, params?: Record<string, unknown>) => string} t
 */
export function channelLabel(channel, connection, t) {
  const c = channel ?? 'video';
  const provider = c === 'video_backup' ? connection.backup : connection.main;
  return t(`room.channel.${c}`, { provider: provider ? t(`consultations.providerName.${provider}`) : '' });
}
