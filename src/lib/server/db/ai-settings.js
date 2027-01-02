// Settings → AI (stage 13): switches (ai_features), one monthly budget and retention (lawyer_settings),
// this month's spend and the last cleanup. Read and saved with the lawyer's own client: RLS lets only the lawyer.
import business from '#config/business.js';
import { listFeatures } from '#lib/ai-features/registry.js';
import { DbError, fromPostgres } from './errors.js';
import { rpc } from './connection.js';

const COLUMNS = 'ai_monthly_budget_usd, retention_transcript_days, retention_ai_log_days, retention_receipts_days, retention_documents_days';

/**
 * @param {import('@supabase/supabase-js').SupabaseClient} sb
 */
export async function readAiSettings(sb) {
  const [rows, settings, spend, runs] = await Promise.all([
    sb.from('ai_features').select('id, enabled'),
    sb.from('lawyer_settings').select(COLUMNS).maybeSingle(),
    rpc(sb, 'ai_month_spend_by_feature', {}).catch(() => ({})),
    sb.from('cleanup_runs').select('at, result').order('at', { ascending: false }).limit(1)
  ]);
  if (rows.error) throw fromPostgres(rows.error);
  if (settings.error) throw fromPostgres(settings.error);
  const on = new Set((rows.data ?? []).filter((r) => r.enabled).map((r) => r.id));
  const byFeature = /** @type {Record<string, number>} */ (spend ?? {});
  const s = settings.data;
  return {
    features: listFeatures().map((f) => ({ id: f.id, group: f.group, needs: f.needs ?? null, enabled: on.has(f.id), spentUsd: Number(byFeature[f.id] ?? 0) })),
    budgetUsd: Number(s?.ai_monthly_budget_usd ?? 0),
    spentUsd: Object.values(byFeature).reduce((a, b) => a + Number(b), 0),
    retention: {
      transcript: s?.retention_transcript_days ?? business.retentionDays.transcriptAfterSummary,
      aiLog: s?.retention_ai_log_days ?? business.retentionDays.aiUsageLog,
      documents: s ? s.retention_documents_days : null,
      receipts: s ? s.retention_receipts_days : null
    },
    lastCleanup: runs.data?.[0] ?? null
  };
}

/**
 * One switch. Only a feature the site knows; the row appears the first time it is switched.
 * @param {import('@supabase/supabase-js').SupabaseClient} sb @param {string} id @param {boolean} enabled
 */
export async function saveFeature(sb, id, enabled) {
  if (!listFeatures().some((f) => f.id === id)) throw new DbError('NOT_FOUND');
  const { error } = await sb.from('ai_features').upsert({ id, enabled }, { onConflict: 'id' });
  if (error) throw fromPostgres(error);
}

/** @param {import('@supabase/supabase-js').SupabaseClient} sb @param {Record<string, unknown>} values */
async function updateSettings(sb, values) {
  const { data, error } = await sb.from('lawyer_settings').update(values).eq('id', true).select('id');
  if (error) throw fromPostgres(error);
  if (!data?.length) throw new DbError('UNAVAILABLE');
}

/** @param {import('@supabase/supabase-js').SupabaseClient} sb @param {number} usd */
export const saveBudget = (sb, usd) => updateSettings(sb, { ai_monthly_budget_usd: usd });

/**
 * @param {import('@supabase/supabase-js').SupabaseClient} sb
 * @param {{ transcript: number, aiLog: number, documents: number | null, receipts: number | null }} r
 */
export const saveRetention = (sb, r) => updateSettings(sb, {
  retention_transcript_days: r.transcript, retention_ai_log_days: r.aiLog,
  retention_documents_days: r.documents, retention_receipts_days: r.receipts
});
