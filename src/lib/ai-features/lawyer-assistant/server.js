// What lawyer-assistant sends to AI and what it keeps of the answer. The data text is made by
// server/assistant/context.js: client names are already «Клиент N», phones, e-mails, codes and requisites are not in it.
import { redact } from '#lib/server/ai/redact.js';

const MODES = ['cabinet', 'room', 'gist'];
const MAX_DATA = 24000;
const MAX_QUESTION = 800;

/**
 * @param {unknown} input {mode, lang, today, data, question, history: [{q, a}], ids: {consultations, documents}}
 */
export function buildRequest(input) {
  const i = /** @type {any} */ (input ?? {});
  if (!MODES.includes(i.mode) || typeof i.data !== 'string' || !i.data.trim()) return null;
  const question = redact(String(i.question ?? '').trim()).slice(0, MAX_QUESTION);
  if (i.mode !== 'gist' && !question) return null;
  const history = (Array.isArray(i.history) ? i.history : []).slice(-6)
    .map((h) => `Юрист: ${redact(String(h?.q ?? '')).slice(0, MAX_QUESTION)}\nПомощник: ${redact(String(h?.a ?? '')).slice(0, 1500)}`);
  const parts = [
    `Режим: ${i.mode}`,
    `Язык ответа: ${i.lang === 'ky' ? 'кыргызский' : 'русский'}`,
    i.today && `Сегодня: ${i.today}`,
    `Данные:\n${redact(i.data).slice(0, MAX_DATA)}`,
    history.length && `Раньше в этом разговоре:\n${history.join('\n\n')}`,
    question && `Вопрос юриста: ${question}`
  ].filter(Boolean);
  return { userData: parts.join('\n\n') };
}

/**
 * Keeps refs only to ids the server gave; a gist is just its lines. A draft message needs a client.
 * @param {import('zod').infer<typeof import('./schema.js').responseSchema>} a
 * @param {any} input
 */
export function handleResponse(a, input) {
  const ids = input?.ids ?? {};
  const known = { consultation: new Set(ids.consultations ?? []), document: new Set(ids.documents ?? []) };
  if (input?.mode === 'gist') {
    const lines = a.text.split('\n').map((l) => l.replace(/^[-•\s]+/, '').trim()).filter(Boolean).slice(0, 3);
    return lines.length ? { points: lines.map((l) => l.slice(0, 200)) } : null;
  }
  const refs = [];
  for (const r of a.refs) {
    if (r.kind === 'payments' && input.mode === 'cabinet') refs.push({ kind: 'payments', id: null });
    else if (r.kind === 'law' && input.mode === 'room') refs.push({ kind: 'law', id: null });
    else if ((r.kind === 'consultation' || r.kind === 'document') && r.id && known[r.kind].has(r.id)) refs.push({ kind: r.kind, id: r.id });
  }
  const unique = [...new Map(refs.map((r) => [`${r.kind}:${r.id}`, r])).values()];
  let draft = a.draft;
  // a clause is for the room's document only; a message for the cabinet
  if (draft && ((draft.kind === 'clause') !== (input.mode === 'room'))) draft = null;
  return { text: a.text.trim(), refs: unique, draft };
}

/**
 * cabinet.consultation.card: «Суть от ИИ» for upcoming consultations — the stored lines, and a few new ones.
 * @param {{ supabase: any, lawyer: any, ids: string[], lang?: string }} ctx
 */
export async function slotData(ctx) {
  const { gists } = await import('#lib/server/assistant/gist.js');
  return gists(ctx.supabase, ctx.lawyer, ctx.ids ?? [], ctx.lang);
}
