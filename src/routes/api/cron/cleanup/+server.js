// Daily cleanup by retention periods (spec 4.8). Called by Vercel Cron (vercel.json), protected by CRON_SECRET.
import { json } from '@sveltejs/kit';
import { CRON_SECRET } from '$app/env/private';
import { runCleanup } from '#lib/server/cleanup.js';
import { dbConfigured } from '#lib/server/db/connection.js';

export const config = { maxDuration: 60 };

/** @type {import('./$types').RequestHandler} */
export async function GET({ request }) {
  const secret = CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return json({ ok: false }, { status: 401 });
  }
  if (!dbConfigured()) return json({ ok: false, code: 'UNAVAILABLE' }, { status: 503 });
  try {
    return json({ ok: true, ...(await runCleanup()) });
  } catch (e) {
    console.error('cleanup failed', e?.code ?? 'UNKNOWN');
    return json({ ok: false, code: 'UNAVAILABLE' }, { status: 500 });
  }
}
