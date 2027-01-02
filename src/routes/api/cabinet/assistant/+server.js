// The lawyer's assistant (stage 12). Under /api/cabinet, so hooks.server.js lets only the lawyer with the code
// entered (AAL2) in; the gateway checks it again. A client never reaches it, and /api/ai/lawyer-assistant
// answers AI_OFF to everyone (there is no lawyer there). The assistant only reads.
import { error, json } from '@sveltejs/kit';
import { ask } from '#lib/server/assistant/ask.js';

const MAX_BODY = 30_000;
const ID = /^[0-9a-f-]{36}$/;

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, locals }) {
  if (!locals.lawyer || !locals.supabase) error(401);
  const raw = await request.text().catch(() => '');
  if (raw.length > MAX_BODY) return json({ ok: false, code: 'AI_OFF' });
  let body = null;
  try { body = JSON.parse(raw); } catch { body = null; }
  const mode = body?.mode === 'room' ? 'room' : 'cabinet';
  const consultationId = typeof body?.consultationId === 'string' && ID.test(body.consultationId) ? body.consultationId : null;
  const history = Array.isArray(body?.history) ? body.history.filter((h) => typeof h?.q === 'string' && typeof h?.a === 'string') : [];
  try {
    const res = await ask({
      sb: locals.supabase, lawyer: locals.lawyer, mode, consultationId, question: String(body?.question ?? ''), history, lang: locals.lang
    });
    return json(res, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return json({ ok: false, code: 'AI_OFF' });
  }
}
