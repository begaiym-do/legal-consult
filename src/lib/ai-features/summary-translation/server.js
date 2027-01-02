// What summary-translation sends (the checked summary and steps, without phones, e-mails, codes) and keeps:
// a translation only if every step came back, in the same order. Dates stay as they are (they are not text).
import { redact } from '#lib/server/ai/redact.js';

/** @param {unknown} raw { summary, steps: [{title, note, when}] } */
export function buildRequest(raw) {
  const input = /** @type {any} */ (raw ?? {});
  if (!String(input.summary ?? '').trim()) return null;
  const steps = (input.steps ?? []).map((s) => ({ title: s.title, note: s.note ?? '', when: s.when ?? null }));
  return { userData: redact(JSON.stringify({ summary: input.summary, steps })) };
}

/**
 * @param {import('zod').infer<typeof import('./schema.js').responseSchema>} answer @param {unknown} raw
 */
export function handleResponse(answer, raw) {
  const input = /** @type {any} */ (raw ?? {});
  if (answer.steps.length !== (input.steps ?? []).length) return null;
  return {
    summary: answer.summary.trim(),
    steps: answer.steps.map((s, i) => ({ title: s.title.trim(), note: s.note.trim(), when: input.steps[i].when ? s.when?.trim() || null : null }))
  };
}
