// «Сейчас в настройках: видео на сайте (Daily), запасной — только звук.» under «Как проводим».
// Pure: gets the lawyer's connection settings and t(); empty string if the settings are not loaded.

/**
 * @param {{ videoProvider: string, backupProvider: string | null, defaultChannel: string } | null} s
 * @param {(key: string, params?: Record<string, unknown>) => string} t
 */
export function settingsNote(s, t) {
  if (!s) return '';
  const name = (p) => t(`consultations.providerName.${p}`);
  const main = {
    video: () => t('consultations.provider.video', { provider: name(s.videoProvider) }),
    video_backup: () => t('consultations.provider.otherVideo', { provider: name(s.backupProvider ?? s.videoProvider) }),
    audio: () => t('consultations.provider.audio'),
    whatsapp: () => t('consultations.provider.whatsapp')
  }[s.defaultChannel];
  if (!main) return '';
  const backup = s.backupProvider && s.defaultChannel !== 'video_backup'
    ? t('consultations.provider.otherVideo', { provider: name(s.backupProvider) })
    : t('consultations.provider.audio');
  return t('consultations.form.settingsNow', { main: main(), backup });
}
