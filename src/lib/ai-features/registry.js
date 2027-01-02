// Registry of AI features: finds every passport (feature.js) automatically (spec 5.2).
// _template is a sample for new features and is never registered.

const passports = import.meta.glob('./*/feature.js', { eager: true, import: 'default' });
const components = import.meta.glob('./*/components/*.svelte');

/** @typedef {{ id: string, slots: string[], audience: 'client' | 'lawyer' | 'server', model: 'fast' | 'careful', prompt: string, consent: string | null, humanReview: boolean, runs: 'now' | 'job', limits: Record<string, number>, defaultEnabled: boolean, webSearch?: 'minjust', group: 'client' | 'cabinet' | 'room' | 'after', needs?: string }} Passport */

/** @type {Record<string, Passport>} */
const features = {};
for (const [path, passport] of Object.entries(passports)) {
  const folder = path.split('/')[1];
  if (folder.startsWith('_')) continue;
  features[passport.id] = passport;
}

/** All registered features. */
export function listFeatures() {
  return Object.values(features);
}

/** @returns {Passport | null} */
export function getFeature(id) {
  return features[id] ?? null;
}

/**
 * Whether a feature is switched on. settings — rows from the ai_features table (stage 2+);
 * without a row the passport's defaultEnabled applies (always false for new features).
 * @param {string} id
 * @param {Record<string, { enabled: boolean }>} [settings]
 */
export function isEnabled(id, settings = {}) {
  const feature = features[id];
  if (!feature) return false;
  return settings[id]?.enabled ?? feature.defaultEnabled;
}

/**
 * Loader of the component an enabled feature puts into a slot, or null.
 * Convention: ai-features/<id>/components/<slot name>.svelte
 * @param {string} slot
 * @param {string[]} enabledIds
 */
export function slotComponent(slot, enabledIds) {
  for (const id of enabledIds) {
    const feature = features[id];
    if (!feature || !feature.slots.includes(slot)) continue;
    const loader = components[`./${id}/components/${slot}.svelte`];
    if (loader) return loader;
  }
  return null;
}
