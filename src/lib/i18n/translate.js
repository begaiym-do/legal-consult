// Translate labels by key: t('cta.book'). Shared ones — common.*.json, feature ones — i18n/ in the feature folder.
import { substitute } from './substitute.js';
import { DEFAULT_LANG } from './languages.js';

// Texts of letters (server/email-templates/i18n) are read by the server only and never reach the browser.
const files = import.meta.glob(['./common.*.json', '../**/i18n/*.json', '!../server/**'], { eager: true, import: 'default' });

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

/**
 * The language a text will actually be shown in: Kyrgyz only once it has a Kyrgyz text, otherwise Russian.
 * Dates inside the text use the same language («21 декабря», not «21-декабрь» inside a Russian sentence).
 * @param {string} lang @param {string} key
 */
export function textLang(lang, key) {
  return lang === DEFAULT_LANG || hasKyrgyz(key) ? lang : DEFAULT_LANG;
}

/** Whether a key has a real Kyrgyz text. */
export function hasKyrgyz(key) {
  const value = dictionaries.ky[key];
  return value !== undefined && !value.startsWith(TODO_KY);
}

/**
 * Text that depends on a number: key.one / key.few / key.many («1 попытка», «2 попытки», «5 попыток»).
 * @param {string} lang
 * @param {string} key without the ending
 * @param {number} count
 * @param {Record<string, string | number>} [params]
 */
export function translatePlural(lang, key, count, params = {}) {
  const form = new Intl.PluralRules(lang === 'ky' ? 'ky' : 'ru').select(count);
  const ending = form === 'one' || form === 'few' ? form : 'many';
  return translate(lang, `${key}.${ending}`, { count, ...params });
}
