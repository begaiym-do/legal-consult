// Connection to Supabase. The server works for clients with the secret key (role service_role) and
// ALWAYS limits data by client_id from the session. The lawyer works with their own token (stage 3,
// @supabase/ssr), so the database checks the lawyer's rights itself. The secret key never reaches the browser.
import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL } from '$app/env/public';
import { SUPABASE_SECRET_KEY } from '$app/env/private';
import { DbError, fromPostgres, fromResult } from './errors.js';

/** @type {import('@supabase/supabase-js').SupabaseClient | null} */
let server = null;

/** Are the database address and the secret key set (cloud environment / Vercel)? */
export function dbConfigured() {
  return Boolean(PUBLIC_SUPABASE_URL && SUPABASE_SECRET_KEY);
}

/** Database client with the secret key. Server only. */
export function serverDb() {
  if (!dbConfigured()) throw new DbError('UNAVAILABLE');
  server ??= createClient(/** @type {string} */ (PUBLIC_SUPABASE_URL), /** @type {string} */ (SUPABASE_SECRET_KEY), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  return server;
}

/**
 * Calls a database function and returns its data; any error becomes a DbError with a text code.
 * Functions that answer {ok: false, …} also throw a DbError.
 * @param {import('@supabase/supabase-js').SupabaseClient} db
 * @param {string} name
 * @param {Record<string, unknown>} [args]
 */
export async function rpc(db, name, args = {}) {
  let response;
  try {
    response = await db.rpc(name, args);
  } catch {
    throw new DbError('UNAVAILABLE');
  }
  if (response.error) throw fromPostgres(response.error);
  const failed = fromResult(response.data);
  if (failed) throw failed;
  return response.data;
}
