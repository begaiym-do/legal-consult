// What prep-checklist sends to AI: the request text and topic only (no name, phone or time).
import { redact } from '#lib/server/ai/redact.js';

/** @param {unknown} input {problem, topic} */
export function buildRequest(input) {
  const i = /** @type {any} */ (input ?? {});
  const problem = String(i.problem ?? '').trim().slice(0, 3000);
  if (!problem) return null;
  const topic = String(i.topic ?? '').trim().slice(0, 60);
  return { userData: redact(topic ? `Тема: ${topic}\n${problem}` : problem) };
}

/** @param {import('zod').infer<typeof import('./schema.js').responseSchema>} answer */
export function handleResponse(answer) {
  return answer.items;
}

/**
 * «booking.confirmed» slot: the saved list, or a new one made once (only with the client's AI consent).
 * @param {{ consultationId: string, consent: boolean, ip: string }} ctx
 */
export async function slotData(ctx) {
  const { callAi } = await import('#lib/server/ai/gateway.js');
  const { getChecklist, requestText, saveAiChecklist } = await import('#lib/server/db/prep.js');
  const saved = await getChecklist(ctx.consultationId);
  if (saved.length || !ctx.consent) return saved;
  const r = await callAi('prep-checklist', await requestText(ctx.consultationId), {
    ip: ctx.ip, item: ctx.consultationId, consent: true, consultationId: ctx.consultationId
  });
  return r.ok ? saveAiChecklist(ctx.consultationId, /** @type {any} */ (r.data)) : [];
}
