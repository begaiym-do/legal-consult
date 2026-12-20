// Language and t() for components. The layout sets the language once, components call useI18n().
import { getContext, setContext } from 'svelte';
import { translate, translatePlural } from './translate.js';

const KEY = Symbol('i18n');

/** Call in +layout.svelte: getLang returns the current language. */
export function setI18n(getLang) {
  setContext(KEY, getLang);
}

/** In a component: const { t, lang } = useI18n(); then {t('cta.book')} and lang(). */
export function useI18n() {
  /** @type {() => string} */
  const getLang = getContext(KEY) ?? (() => 'ru');
  return {
    lang: getLang,
    /** @param {string} key @param {Record<string, string | number>} [params] */
    t: (key, params) => translate(getLang(), key, params),
    /** @param {string} key @param {number} count @param {Record<string, string | number>} [params] */
    tp: (key, count, params) => translatePlural(getLang(), key, count, params)
  };
}
