// What request-triage sends to AI (the request text only: no name, phone or time) and the card it gets back.
import { redact } from '#lib/server/ai/redact.js';

export const PER_PAGE = 5;

/** @param {unknown} input {problem, story, answers, topic} */
export function buildRequest(input) {
  const i = /** @type {any} */ (input ?? {});
  const answers = Array.isArray(i.answers) ? i.answers.filter((a) => a?.a).map((a) => `${a.q} — ${a.a}`).join('\n') : '';
  const parts = [
    i.topic && `Тема от клиента: ${i.topic}`, i.problem && `Короткая версия: ${i.problem}`,
    i.story && i.story !== i.problem && `Рассказ: ${i.story}`, answers && `Ответы:\n${answers}`
  ].filter(Boolean);
  if (!i.problem && !i.story) return null;
  return { userData: redact(parts.join('\n\n').slice(0, 5000)) };
}

/** @param {import('zod').infer<typeof import('./schema.js').responseSchema>} a */
export function handleResponse(a) {
  return { urgency: a.urgent ? 'high' : 'normal', topic: a.topic.trim(), card: { points: a.points, clarify: a.clarify } };
}

/**
 * Order the AI suggests: urgent first, then by the consultation time. A hint only: the page can sort by booking time.
 * @template {{ urgency: string | null, startsAt: string }} T
 * @param {T[]} list
 */
export function aiOrder(list) {
  const rank = (r) => (r.urgency === 'high' ? 0 : 1);
  return [...list].sort((a, b) => rank(a) - rank(b) || a.startsAt.localeCompare(b.startsAt));
}

/**
 * cabinet.requests slot: requests with facts from the database; up to PER_PAGE new cards are made by AI,
 * and only for requests whose client gave the AI consent.
 * @param {{ supabase: any, lawyer: any }} ctx
 */
export async function slotData(ctx) {
  const { callAi } = await import('#lib/server/ai/gateway.js');
  const { listRequests, saveCard } = await import('#lib/server/db/requests.js');
  const list = await listRequests(ctx.supabase);
  const todo = list.filter((r) => r.aiConsent && !r.card).slice(0, PER_PAGE);
  await Promise.all(todo.map(async (r) => {
    const res = await callAi('request-triage', r, { lawyer: ctx.lawyer, consent: true, consultationId: r.id });
    if (!res.ok) return;
    const card = /** @type {ReturnType<typeof handleResponse>} */ (res.data);
    await saveCard(r.id, card, r.hasIntake, r.story || r.problem).catch(() => {});
    Object.assign(r, card);
  }));
  return { requests: aiOrder(list).map(({ story, answers, hasIntake, ...r }) => ({ ...r, original: story || r.problem })) };
}
