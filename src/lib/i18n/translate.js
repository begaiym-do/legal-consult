// Translate labels by key: t('cta.book'). Shared ones — common.*.json, feature ones — i18n/ in the feature folder.
import { substitute } from './substitute.js';
import { DEFAULT_LANG } from './languages.js';

const files = import.meta.glob(['./common.*.json', '../**/i18n/*.json'], { eager: true, import: 'default' });

/** Marker: «no Kyrgyz text yet». */
export const TODO_KY = 'TODO-KY';

/** @type {Record<string, Record<string, string>>} */
const dictionaries = { ru: {}, ky: {} };

for (const [path, dict] of Object.entries(files)) {
  const lang = path.match(/(?:common\.|\/)(ru|ky)\.json$/)?.[1];
  if (!lang) continue;
  for (const [key, value] of Object.entries(dict)) {
    if (key === '_help') continue;
    dictionaries[lang][key] = value;
  }
}

/**
 * @param {string} lang
 * @param {string} key
 * @param {Record<string, string | number>} [params]
 */
export function translate(lang, key, params) {
  let value = dictionaries[lang]?.[key];
  if (value === undefined || value.startsWith(TODO_KY)) value = dictionaries[DEFAULT_LANG][key];
  if (value === undefined) return key;
  return substitute(value, lang, params);
}

/** Whether a key has a real Kyrgyz text. */
export function hasKyrgyz(key) {
  const value = dictionaries.ky[key];
  return value !== undefined && !value.startsWith(TODO_KY);
}
