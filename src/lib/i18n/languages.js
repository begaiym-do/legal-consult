// Site languages. Russian is the default.
import features from '#config/features.js';

export const DEFAULT_LANG = 'ru';
export const LANGS = features.kyrgyz ? ['ru', 'ky'] : ['ru'];

/** Return a supported language or Russian. */
export function normalizeLang(value) {
  return LANGS.includes(value) ? value : DEFAULT_LANG;
}
