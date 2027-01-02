// Switch, model tier and prompt version of a feature (table ai_features, spec 4.7) and the monthly AI budget.
// No row = off. Read with the secret key: the check runs on the server for clients too.
import aiConfig from '#config/ai.js';
import { listFeatures } from '#lib/ai-features/registry.js';
import { dbConfigured, rpc, serverDb } from '../db/connection.js';

/**
 * A feature's switch, model tier and prompt version; budgetUsd is the one monthly budget of all AI
 * (Settings → AI, lawyer_settings). No row = off; no budget = 0 = AI is not called.
 * @param {string} id
 * @returns {Promise<{ enabled: boolean, tier: 'fast' | 'careful', promptVersion: number, budgetUsd: number }>}
 */
export async function featureSettings(id) {
  const off = { enabled: false, tier: /** @type {const} */ ('fast'), promptVersion: 1, budgetUsd: aiConfig.defaultMonthlyBudgetUsd };
  if (!dbConfigured()) return off;
  const [row, money] = await Promise.all([
    serverDb().from('ai_features').select('enabled, model_tier, prompt_version').eq('id', id).maybeSingle(),
    serverDb().from('lawyer_settings').select('ai_monthly_budget_usd').maybeSingle()
  ]);
  if (row.error || !row.data) return off;
  const budgetUsd = money.error || !money.data ? aiConfig.defaultMonthlyBudgetUsd : Number(money.data.ai_monthly_budget_usd);
  return { enabled: row.data.enabled, tier: row.data.model_tier, promptVersion: row.data.prompt_version, budgetUsd };
}

/** Money all AI features spent this month, USD: the budget is one for all (stage 13). */
export async function monthSpend() {
  return Number(await rpc(serverDb(), 'ai_total_month_spend', {})) || 0;
}

/** Ids of the features that are on now (for the page slots). Never throws: AI must not break a page. */
export async function enabledFeatureIds() {
  if (!dbConfigured()) return [];
  const { data, error } = await serverDb().from('ai_features').select('id, enabled').eq('enabled', true);
  if (error || !data) return [];
  const known = new Set(listFeatures().map((f) => f.id));
  return data.map((r) => r.id).filter((id) => known.has(id));
}
