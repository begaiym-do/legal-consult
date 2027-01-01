// «Суть от ИИ» in the cards of upcoming consultations (stage 12): 2–3 lines about the client's request.
// Stored lines (also those of request-triage) are shown as they are; a few missing ones are made on opening the
// cabinet, only for requests whose client gave the AI consent. The name never goes to AI.
import { getFeature } from '#lib/ai-features/registry.js';
import { aliasMap, hideNames, showNames } from '#lib/logic/aliases.js';
import { callAi } from '../ai/gateway.js';
import { saveGist } from '../db/requests.js';
import { fromPostgres } from '../db/errors.js';
import { ASSISTANT } from './ask.js';

const STORY_CHARS = 3000;
const one = (v) => (Array.isArray(v) ? v[0] : v);

/**
 * @param {import('@supabase/supabase-js').SupabaseClient} sb the lawyer's client
 * @param {any} lawyer @param {string[]} ids @param {string} [lang]
 * @returns {Promise<Record<string, string[]>>}
 */
export async function gists(sb, lawyer, ids, lang = 'ru', deps = {}) {
  if (!ids.length) return {};
  const [list, consents] = await Promise.all([
    sb.from('consultations').select('id, topic, problem, clients(id, name), consultation_intake(full_story, lawyer_card)').in('id', ids),
    sb.from('consents').select('consultation_id').in('consultation_id', ids).eq('kind', 'ai_text')
  ]);
  if (list.error) throw fromPostgres(list.error);
  if (consents.error) throw fromPostgres(consents.error);
  const consented = new Set((consents.data ?? []).map((c) => c.consultation_id));
  /** @type {Record<string, string[]>} */
  const out = {};
  const todo = [];
  for (const r of list.data ?? []) {
    const intake = one(r.consultation_intake);
    const points = intake?.lawyer_card?.points;
    if (Array.isArray(points) && points.length) out[r.id] = points.slice(0, 3);
    else if (consented.has(r.id) && (intake?.full_story || r.problem)) todo.push({ r, intake });
  }
  const max = getFeature(ASSISTANT)?.limits.gistPerPage ?? 0;
  await Promise.all(todo.slice(0, max).map(async ({ r, intake }) => {
    const map = aliasMap([one(r.clients)].filter(Boolean));
    const story = String(intake?.full_story || r.problem).slice(0, STORY_CHARS);
    const data = hideNames([r.topic && `Тема: ${r.topic}`, `Заявка клиента:\n${story}`].filter(Boolean).join('\n\n'), map);
    const res = await (deps.ai ?? callAi)(ASSISTANT, { mode: 'gist', lang, data, ids: {} }, { lawyer, consultationId: r.id });
    if (!res.ok) return;
    const points = /** @type {{ points: string[] }} */ (res.data).points.map((p) => showNames(p, map));
    out[r.id] = points;
    await (deps.save ?? saveGist)(r.id, points, Boolean(intake), story).catch(() => {});
  }));
  return out;
}
