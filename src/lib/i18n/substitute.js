// Placeholders in texts: {price}, {currency}, {site.whatsapp}, {site.email}, {site.name} (spec 5.6).
import business from '#config/business.js';
import site from '#config/site.js';

/** Global placeholder names — allowed in texts and simple pages. */
export const GLOBAL_PLACEHOLDERS = ['price', 'currency', 'site.name', 'site.tagline', 'site.whatsapp', 'site.email'];

/** Values of global placeholders for language lang. */
export function globalValues(lang) {
  return {
    price: String(business.pricePerMinute),
    currency: business.currency,
    'site.name': site.name[lang] ?? site.name.ru,
    'site.tagline': site.tagline[lang] ?? site.tagline.ru,
    'site.whatsapp': site.whatsapp,
    'site.email': site.email
  };
}

/**
 * Replace {name} with values: params first, then globals. Unknown placeholders stay as they are.
 * @param {string} text
 * @param {string} lang
 * @param {Record<string, string | number>} [params]
 */
export function substitute(text, lang, params = {}) {
  const globals = globalValues(lang);
  return text.replace(/\{([a-zA-Z][\w.]*)\}/g, (whole, name) => {
    if (name in params) return String(params[name]);
    if (name in globals) return globals[name];
    return whole;
  });
}
