// The lawyer opens a receipt: a one-minute signed link (PDF as a download). Hooks checked the code (AAL2).
import { error, redirect } from '@sveltejs/kit';
import { receiptLink } from '#lib/server/db/payments.js';

/** @type {import('./$types').RequestHandler} */
export async function GET({ params, locals, setHeaders }) {
  if (!locals.supabase || !/^[0-9a-f-]{36}$/i.test(params.id)) error(404);
  let link;
  try {
    link = await receiptLink(locals.supabase, params.id);
  } catch {
    error(404);
  }
  setHeaders({ 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' });
  redirect(303, link);
}
