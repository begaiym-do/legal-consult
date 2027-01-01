// What live-captions sends (one phrase, without phones, e-mails, codes) and the translation it gets back.
import { redact } from '#lib/server/ai/redact.js';

/** @param {unknown} input { text } */
export function buildRequest(input) {
  const text = String(/** @type {any} */ (input)?.text ?? '').trim();
  return text ? { userData: redact(text.slice(0, 5000)) } : null;
}

/** @param {import('zod').infer<typeof import('./schema.js').responseSchema>} answer */
export function handleResponse(answer) {
  const translation = answer.translation.trim();
  return translation ? { translation } : null;
}
