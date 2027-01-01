// «Итоги консультации» on the server (spec 3.12): what goes into the AI, the job after the end,
// «Другой шаблон» and the Kyrgyz translation. Everything goes through the gateway; the lawyer's own token reads
// the data (RLS). The client's name is put into the draft here and never reaches the AI.
import { callAi } from '../ai/gateway.js';
import { ensureJob, runJob } from '../ai/jobs.js';
import { listTemplates } from '../content/templates.js';
import { transcript } from '../db/room.js';
import { SUMMARY_FEATURE, clientSummary, insertAiSummary, intakeStory } from '../db/summaries.js';
import { enabledFeatureIds } from '../ai/settings.js';
import { siteDay } from '#lib/logic/site-time.js';
import { fillName } from '#lib/logic/summary.js';

export const TRANSLATION_FEATURE = 'summary-translation';

/**
 * The AI features the client's end screen may show: the summary, if the feature is on or a summary was sent.
 * Never throws. @param {{ id: string }} room @param {string} clientId
 */
export async function endScreenAi(room, clientId, deps = {}) {
  try {
    if ((await (deps.enabled ?? enabledFeatureIds)()).includes(SUMMARY_FEATURE)) return [SUMMARY_FEATURE];
    const s = await (deps.client ?? clientSummary)(room.id, clientId);
    return s?.state === 'sent' ? [SUMMARY_FEATURE] : [];
  } catch {
    return [];
  }
}

/** After «Завершить»: a job for the summary, only if the feature is on. Never throws. */
export const queueSummary = (consultationId) => ensureJob(SUMMARY_FEATURE, consultationId);

/**
 * An AI draft for the consultation, or null (AI off, no answer).
 * @param {import('@supabase/supabase-js').SupabaseClient} sb
 * @param {any} lawyer locals.lawyer
 * @param {{ id: string, topic: string, problem: string, startsAt: string, clientName: string }} c
 * @param {string} [template] «Другой шаблон»
 */
export async function draftSummary(sb, lawyer, c, template, deps = {}) {
  const ai = deps.ai ?? callAi;
  const [story, lines] = await Promise.all([intakeStory(sb, c.id).catch(() => ''), (deps.transcript ?? transcript)(sb, c.id).catch(() => [])]);
  const res = await ai(SUMMARY_FEATURE, {
    date: siteDay(new Date(c.startsAt)), topic: c.topic, problem: c.problem, story,
    transcript: lines.map((l) => ({ speaker: l.speaker, text: l.text })),
    templates: listTemplates(), template
  }, { lawyer, consultationId: c.id });
  if (!res.ok) return null;
  const d = /** @type {any} */ (res.data);
  return { ...d, document: fillName(d.document, c.clientName) };
}

/**
 * Runs the summary job of this consultation once (the «Итоги» page asks when it sees a queued job).
 * @returns {Promise<'done' | 'failed' | 'busy'>}
 */
export async function runSummary(sb, lawyer, state, deps = {}) {
  if (!state.job || state.summary) return 'busy';
  return (deps.run ?? runJob)(state.job, SUMMARY_FEATURE, async () => {
    const d = await draftSummary(sb, lawyer, state.consultation, undefined, deps);
    if (!d) return false;
    await (deps.insert ?? insertAiSummary)(state.consultation.id, state.job.id, d);
    return true;
  });
}

/**
 * The Kyrgyz translation of the checked summary and steps, as stored (JSON text), or null.
 * @param {any} lawyer @param {string} consultationId @param {string} summary @param {Array<any>} steps
 */
export async function translateSummary(lawyer, consultationId, summary, steps, deps = {}) {
  const res = await (deps.ai ?? callAi)(TRANSLATION_FEATURE, { summary, steps }, { lawyer, consultationId });
  return res.ok ? JSON.stringify(res.data) : null;
}
