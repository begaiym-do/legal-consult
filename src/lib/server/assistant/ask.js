// One question to the lawyer's assistant (stage 12): builds the data, calls AI through the gateway, puts the names
// back and turns the answer's refs into links of the site. Reads only; never sends, confirms or changes anything.
import { hideNames, showNames, clientOf } from '#lib/logic/aliases.js';
import { callAi } from '../ai/gateway.js';
import { prepareWhatsapp } from '../messaging/index.js';
import { hitRateLimit } from '../security/rate-limit.js';
import { cabinetData, describeCabinet, describeRoom, roomData, todayLine } from './context.js';

export const ASSISTANT = 'lawyer-assistant';
const HISTORY = 6;
const MAX_QUESTION = 800;

/** @typedef {{ kind: string, id: string | null }} Ref */

/**
 * A link for each ref the gateway kept. Consultations open their room while they are ahead;
 * documents open through the cabinet (a one-minute link); «law» opens the room's «Закон» tab.
 * @param {Ref[]} refs @param {Record<string, { kind: string, id: string, status?: string }>} known
 */
export function refLinks(refs, known) {
  /** @type {Array<{ kind: string, href?: string }>} */
  const out = [];
  for (const r of refs) {
    if (r.kind === 'payments') out.push({ kind: 'payments', href: '/cabinet/payments' });
    else if (r.kind === 'law') out.push({ kind: 'law' });
    else {
      const k = r.id ? known[r.id] : null;
      if (k?.kind === 'document') out.push({ kind: 'document', href: `/cabinet/documents/${k.id}` });
      else if (k?.kind === 'consultation' && k.status !== 'ended') out.push({ kind: 'consultation', href: `/cabinet/consultations/${k.id}/room` });
    }
  }
  return out;
}

/**
 * @param {{ sb: any, lawyer: any, mode: 'cabinet' | 'room', consultationId?: string | null, question: string,
 *   history?: Array<{ q: string, a: string }>, lang: string, now?: Date }} q
 * @returns {Promise<{ ok: true, text: string, refs: Array<{ kind: string, href?: string }>, draft: { kind: string, text: string, whatsapp?: string } | null }
 *   | { ok: false, code: 'AI_OFF' | 'LIMIT' | 'NOT_FOUND' }>}
 */
export async function ask(q, deps = {}) {
  const question = String(q.question ?? '').trim().slice(0, MAX_QUESTION);
  if (!question) return { ok: false, code: 'AI_OFF' };
  const limit = await (deps.limit ?? hitRateLimit)('aiLawyerAssistant', 'lawyer');
  if (!limit.allowed) return { ok: false, code: 'LIMIT' };
  let described;
  if (q.mode === 'room') {
    const d = q.consultationId ? await (deps.room ?? roomData)(q.sb, q.consultationId) : null;
    if (!d) return { ok: false, code: 'NOT_FOUND' };
    described = describeRoom(d);
  } else {
    described = describeCabinet(await (deps.cabinet ?? cabinetData)(q.sb));
  }
  const { text, map, clients, refs: known } = described;
  const hide = (s) => hideNames(s, map);
  const input = {
    mode: q.mode, lang: q.lang, today: todayLine(q.now ?? new Date()), data: text, question: hide(question),
    history: (q.history ?? []).slice(-HISTORY).map((h) => ({ q: hide(h?.q ?? ''), a: hide(h?.a ?? '') })),
    ids: { consultations: Object.keys(known).filter((k) => k.startsWith('C')), documents: Object.keys(known).filter((k) => k.startsWith('D')) }
  };
  const res = await (deps.ai ?? callAi)(ASSISTANT, input, { lawyer: q.lawyer, consultationId: q.mode === 'room' ? q.consultationId : null });
  if (!res.ok) return { ok: false, code: 'AI_OFF' };
  const a = /** @type {{ text: string, refs: Ref[], draft: { kind: string, text: string, client: string | null } | null }} */ (res.data);
  let draft = null;
  if (a.draft) {
    const body = showNames(a.draft.text, map);
    const to = a.draft.kind === 'message' ? clientOf(a.draft.client ?? '', map) : null;
    const phone = to ? clients.find((c) => c.id === to.id)?.whatsapp : '';
    draft = { kind: a.draft.kind, text: body, ...(phone ? { whatsapp: prepareWhatsapp({ to: phone, text: body }).url } : {}) };
  }
  return { ok: true, text: showNames(a.text, map), refs: refLinks(a.refs, known), draft };
}
