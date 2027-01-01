// What live-notes sends (one phrase, who said it, facts already kept — without phones, e-mails, codes) and what
// it keeps: a date or a sum only if those exact words are in the phrase, so a mark never shows what was not said.
import { redact } from '#lib/server/ai/redact.js';
import passport from './feature.js';

/** @param {unknown} input { text, speaker: 'lawyer' | 'client', facts: string[] } */
export function buildRequest(input) {
  const i = /** @type {any} */ (input ?? {});
  const text = String(i.text ?? '').trim();
  if (!text) return null;
  const who = i.speaker === 'lawyer' ? 'Юрист' : 'Клиент';
  const facts = (Array.isArray(i.facts) ? i.facts : []).slice(-passport.limits.knownFacts);
  const known = facts.length ? `Уже записанные факты:\n${facts.map((f) => `- ${f}`).join('\n')}\n\n` : '';
  return { userData: redact(`${known}Фраза (${who}): ${text}`.slice(0, 6000)) };
}

/**
 * @param {import('zod').infer<typeof import('./schema.js').responseSchema>} answer
 * @param {unknown} input
 */
export function handleResponse(answer, input) {
  const text = String(/** @type {any} */ (input)?.text ?? '');
  const marks = answer.marks
    .map((m) => ({ kind: m.kind, text: m.text.trim() }))
    .filter((m) => (m.kind === 'agreed' ? true : m.text && text.includes(m.text)))
    .map((m) => (m.kind === 'agreed' ? { kind: m.kind, text: '' } : m));
  const unique = marks.filter((m, i) => marks.findIndex((n) => n.kind === m.kind && n.text === m.text) === i);
  return { marks: unique, fact: answer.fact?.trim() || null };
}
