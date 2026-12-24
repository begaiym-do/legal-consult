// One entry point for all AI features. The server decides whether AI may run (spec 4.7).
// For client features the consent is the checkbox sent with the request; it is stored with the booking.
import { json } from '@sveltejs/kit';
import { callAi } from '#lib/server/ai/gateway.js';
import { ipHash } from '#lib/server/security/client-ip.js';

const MAX_BODY = 20_000;

/** @type {import('./$types').RequestHandler} */
export async function POST(event) {
  const { params, request, locals } = event;
  const raw = await request.text().catch(() => '');
  if (raw.length > MAX_BODY) return json({ ok: false, code: 'AI_OFF' });
  let input = null;
  try { input = JSON.parse(raw); } catch { input = null; }
  const draft = typeof input?.draft === 'string' ? input.draft.slice(0, 40) : undefined;
  const result = await callAi(params.feature, input, {
    client: locals.client, lawyer: locals.lawyer, ip: ipHash(event), item: draft, consent: input?.consent === true
  });
  return json(result);
}
