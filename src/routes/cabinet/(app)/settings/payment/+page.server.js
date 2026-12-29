// Settings → Реквизиты (CabinetSettingsPayment). Read with the lawyer's token; saving needs a fresh
// authenticator code (step-up) — the database refuses it otherwise (RLS totp_fresh, spec 3.6).
import { fail } from '@sveltejs/kit';
import business from '#config/business.js';
import site from '#config/site.js';
import { confirmWithCode } from '#lib/server/auth/step-up.js';
import { parseRequisites, toRow } from '#lib/server/cabinet/requisites-form.js';
import { DbError } from '#lib/server/db/errors.js';
import { affectedClients, getRequisites, requisitesHistory, saveRequisites } from '#lib/server/db/payment-details.js';

const HISTORY_SHOWN = 5;
const HISTORY_ALL = 200;

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, url }) {
  try {
    const all = url.searchParams.get('history') === 'all';
    const [requisites, history, affected] = await Promise.all([
      getRequisites(locals.supabase), requisitesHistory(locals.supabase, all ? HISTORY_ALL : HISTORY_SHOWN), affectedClients(locals.supabase)
    ]);
    return { requisites, history, affected, tag: site.paymentCodeTag, countryCode: business.phoneCountryCode, loadError: null };
  } catch (e) {
    return { requisites: null, history: { items: [], more: false }, affected: 0, tag: site.paymentCodeTag, countryCode: business.phoneCountryCode,
      loadError: e instanceof DbError ? e.code : 'UNAVAILABLE' };
  }
}

/** @param {FormData} form */
const read = (form) => parseRequisites(String(form.get('requisites') ?? ''));

/** @type {import('./$types').Actions} */
export const actions = {
  // Step 1: the fields are fine → the page shows the warning (if needed) and asks for the code.
  check: async ({ request }) => {
    const parsed = read(await request.formData());
    if (!parsed.ok) return fail(400, { field: parsed.field });
    return { stage: 'checked' };
  },
  // Step 2: the code, then the save. The fields are checked again: the page could have been changed.
  save: async ({ request, locals }) => {
    const form = await request.formData();
    const parsed = read(form);
    if (!parsed.ok) return fail(400, { field: parsed.field });
    const check = await confirmWithCode(locals.supabase, String(form.get('code') ?? ''), locals.lawyer?.id);
    if (!check.ok) return fail(400, { stage: 'codeError', codeError: check.error, params: check.params ?? {} });
    try {
      await saveRequisites(locals.supabase, toRow(parsed.requisites));
      return { saved: true };
    } catch (e) {
      // Only the code goes to the log: never the requisites.
      console.error('save requisites failed', e instanceof DbError ? e.code : 'UNAVAILABLE');
      return fail(400, { dbError: e instanceof DbError ? e.code : 'UNAVAILABLE' });
    }
  }
};
