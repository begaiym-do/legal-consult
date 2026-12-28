// Switch, model tier, prompt version and monthly budget of a feature (table ai_features, spec 4.7).
// No row = off. Read with the secret key: the check runs on the server for clients too.
import aiConfig from '#config/ai.js';
import { listFeatures } from '#lib/ai-features/registry.js';
import { dbConfigured, rpc, serverDb } from '../db/connection.js';

/**
 * @param {string} id
 * @returns {Promise<{ enabled: boolean, tier: 'fast' | 'careful', promptVersion: number, budgetUsd: number }>}
 */
export async function featureSettings(id) {
  const off = { enabled: false, tier: /** @type {const} */ ('fast'), promptVersion: 1, budgetUsd: aiConfig.defaultMonthlyBudgetUsd };
  if (!dbConfigured()) return off;
  const { data, error } = await serverDb().from('ai_features')
    .select('enabled, model_tier, prompt_version, monthly_budget_usd').eq('id', id).maybeSingle();
  if (error || !data) return off;
  return { enabled: data.enabled, tier: data.model_tier, promptVersion: data.prompt_version, budgetUsd: Number(data.monthly_budget_usd) };
}

/** Money spent this month by the feature, USD. */
export async function monthSpend(id) {
  return Number(await rpc(serverDb(), 'ai_month_spend', { p_feature: id })) || 0;
}

/** Ids of the features that are on now (for the page slots). Never throws: AI must not break a page. */
export async function enabledFeatureIds() {
  if (!dbConfigured()) return [];
  const { data, error } = await serverDb().from('ai_features').select('id, enabled').eq('enabled', true);
  if (error || !data) return [];
  const known = new Set(listFeatures().map((f) => f.id));
  return data.map((r) => r.id).filter((id) => known.has(id));
}
