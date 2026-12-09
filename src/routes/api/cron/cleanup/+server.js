// Daily cleanup by retention periods (spec 4.8). Called by Vercel Cron, protected by CRON_SECRET.
// The database cleanup function arrives in stage 13; for now the endpoint only checks the secret.
import { json } from '@sveltejs/kit';
import { CRON_SECRET } from '$app/env/private';

/** @type {import('./$types').RequestHandler} */
export function GET({ request }) {
  const secret = CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return json({ ok: false }, { status: 401 });
  }
  return json({ ok: true, cleaned: 0, note: 'cleanup arrives in stage 13' });
}
