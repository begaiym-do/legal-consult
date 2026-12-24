// «Пробный звонок»: a short room only for the lawyer (the hooks already checked AAL2 for /cabinet).
import { error, json } from '@sveltejs/kit';
import site from '#config/site.js';
import { PROVIDERS } from '#lib/logic/connection-options.js';
import { testCall } from '#lib/server/video/provider.js';

/** @type {import('./$types').RequestHandler} */
export async function POST({ url, locals }) {
  if (!locals.supabase) error(404);
  const provider = url.searchParams.get('provider') ?? '';
  if (!PROVIDERS.includes(provider)) error(400);
  const name = site.lawyerName[locals.lang] ?? site.lawyerName.ru;
  const call = await testCall(provider, name, url.searchParams.get('audio') === '1');
  return json(call, { headers: { 'cache-control': 'no-store' } });
}
