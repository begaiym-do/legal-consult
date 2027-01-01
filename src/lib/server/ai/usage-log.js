// ai_usage_log: feature, model, prompt version, tokens, cost, outcome. Never the text of a request or answer.
import aiConfig from '#config/ai.js';
import { dbConfigured, serverDb } from '../db/connection.js';

/** Cost of a call, USD: tokens, plus web searches (law-hints). */
export function costUsd(model, inputTokens, outputTokens, searches = 0) {
  const p = aiConfig.prices[model];
  const tokens = p ? (inputTokens * p.input + outputTokens * p.output) / 1e6 : 0;
  return tokens + searches * aiConfig.webSearchUsd;
}

/**
 * @param {{ feature: string, model: string, promptVersion: number, inputTokens?: number, outputTokens?: number, searches?: number,
 *   outcome: 'ok' | 'error' | 'invalid' | 'off' | 'budget', errorCode?: string | null, consultationId?: string | null }} e
 */
export async function logUsage(e) {
  if (!dbConfigured()) return;
  const input = e.inputTokens ?? 0;
  const output = e.outputTokens ?? 0;
  await serverDb().from('ai_usage_log').insert({
    feature: e.feature, model: e.model, prompt_version: e.promptVersion, input_tokens: input, output_tokens: output,
    cost_usd: costUsd(e.model, input, output, e.searches ?? 0), outcome: e.outcome, error_code: e.errorCode ?? null,
    consultation_id: e.consultationId ?? null
  }).then(() => {}, () => {});
}
