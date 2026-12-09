// One entry point for all AI features. The server decides whether AI may run (spec 4.7).
import { json } from '@sveltejs/kit';
import { callAi } from '#lib/server/ai/gateway.js';

/** @type {import('./$types').RequestHandler} */
export async function POST({ params, request, locals }) {
  const input = await request.json().catch(() => null);
  const result = await callAi(params.feature, input, { client: locals.client, lawyer: locals.lawyer });
  return json(result);
}
