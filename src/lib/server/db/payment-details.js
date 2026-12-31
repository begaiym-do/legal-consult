// Requisites (Settings → Реквизиты) and their history. The lawyer reads and saves with their own token:
// RLS lets them save only within 5 minutes of a fresh authenticator code (spec 3.6).
import { fromRow } from '#lib/logic/requisites.js';
import { DbError } from './errors.js';
import { rpc } from './connection.js';

/** @param {import('@supabase/supabase-js').SupabaseClient} sb */
export async function getRequisites(sb) {
  const { data, error } = await sb.from('payment_details').select('*').maybeSingle();
  if (error) throw new DbError('UNAVAILABLE');
  return fromRow(data);
}

/**
 * Every saved version, newest first, each with what it replaced (the version before it).
 * @param {import('@supabase/supabase-js').SupabaseClient} sb @param {number} limit
 */
export async function requisitesHistory(sb, limit) {
  const { data, error } = await sb.from('payment_details_history').select('id, snapshot, changed_at, changed_by')
    .order('id', { ascending: false }).limit(limit + 1);
  if (error) throw new DbError('UNAVAILABLE');
  const rows = data ?? [];
  return {
    more: rows.length > limit,
    items: rows.slice(0, limit).map((r, i) => ({
      at: r.changed_at, byLawyer: Boolean(r.changed_by), after: fromRow(r.snapshot), before: fromRow(rows[i + 1]?.snapshot) ?? null
    }))
  };
}

/** How many clients still pay by the current requisites (unpaid, rejected, receipt on check). */
export const affectedClients = async (sb) => Number(await rpc(sb, 'count_clients_affected_by_requisites_change'));

/**
 * Saves the one requisites row. A 42501 from RLS means the code is older than 5 minutes.
 * @param {import('@supabase/supabase-js').SupabaseClient} sb @param {Record<string, unknown>} row
 */
export async function saveRequisites(sb, row) {
  const { error } = await sb.from('payment_details').upsert(row, { onConflict: 'id' });
  if (!error) return;
  if (error.code === '42501') throw new DbError('FORBIDDEN');
  if (error.code === '23514') throw new DbError('INVALID_DATA');
  throw new DbError('UNAVAILABLE');
}
