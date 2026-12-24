// Server data for a slot: a page asks for its slot by name and gets what the enabled feature prepared
// (export slotData(ctx) in ai-features/<id>/server.js). The page never names a feature (spec 5.1).
import { getFeature } from '#lib/ai-features/registry.js';

const servers = import.meta.glob('/src/lib/ai-features/*/server.js', { eager: true });

/**
 * @param {string} slot
 * @param {string[]} enabled ids of the features that are on
 * @param {Record<string, unknown>} ctx what the page knows (consultation, ip, consent…)
 * @returns {Promise<unknown>} null when no enabled feature fills the slot or it failed
 */
export async function slotData(slot, enabled, ctx) {
  for (const id of enabled) {
    const f = getFeature(id);
    const server = /** @type {any} */ (servers[`/src/lib/ai-features/${id}/server.js`]);
    if (!f?.slots.includes(slot) || typeof server?.slotData !== 'function') continue;
    try {
      return await server.slotData(ctx);
    } catch {
      return null;
    }
  }
  return null;
}
