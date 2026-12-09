// The only door to AI (spec 4.7). Every call goes: switch → consent → rights → limit → budget →
// provider → zod schema → usage log. Any failed check returns AI_OFF and the page shows the path without AI.
//
// Stage 0: the gateway is empty and ALWAYS answers AI_OFF. Checks and the provider arrive with the AI stages.
import { getFeature } from '#lib/ai-features/registry.js';

/** @typedef {{ ok: true, data: unknown } | { ok: false, code: 'AI_OFF' }} AiResult */

export const AI_OFF = /** @type {const} */ ({ ok: false, code: 'AI_OFF' });

/**
 * @param {string} featureId
 * @param {unknown} input
 * @param {{ client: unknown, lawyer: unknown }} who
 * @returns {Promise<AiResult>}
 */
export async function callAi(featureId, input, who) {
  const feature = getFeature(featureId);
  if (!feature) return AI_OFF;
  void input;
  void who;
  return AI_OFF;
}
