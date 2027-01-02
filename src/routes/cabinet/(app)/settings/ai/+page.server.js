// Settings → AI (stage 13, approved sketch): one switch per AI feature, one monthly budget, retention periods.
// The lawyer reads and saves with their own token (RLS); values are checked here and again by the database.
import { fail } from '@sveltejs/kit';
import { parseBudget, parseDays } from '#lib/logic/ai-settings.js';
import { readAiSettings, saveBudget, saveFeature, saveRetention } from '#lib/server/db/ai-settings.js';
import { DbError } from '#lib/server/db/errors.js';
import { readTranscriptionStart } from '#lib/server/db/transcription-settings.js';
import { field } from '#lib/server/security/validate.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const [settings, transcription] = await Promise.all([readAiSettings(locals.supabase), readTranscriptionStart(locals.supabase)]);
  return { ...settings, transcriptionOffered: transcription !== 'none' };
}

/** @param {unknown} e @param {string} where */
function failed(e, where) {
  console.error(`save ai ${where} failed`, e instanceof DbError ? e.code : 'UNAVAILABLE');
  return fail(400, { [`${where}Error`]: 'error.generic' });
}

/** @type {import('./$types').Actions} */
export const actions = {
  feature: async ({ request, locals }) => {
    const form = await request.formData();
    const id = field(form, 'id', 60);
    try {
      await saveFeature(locals.supabase, id, form.has('enabled'));
      return { featureSaved: id };
    } catch (e) {
      return failed(e, 'feature');
    }
  },

  budget: async ({ request, locals }) => {
    const form = await request.formData();
    const budget = parseBudget(field(form, 'budget', 12));
    if (!budget.ok) return fail(400, { budgetError: 'aiSettings.budget.bad' });
    try {
      await saveBudget(locals.supabase, budget.value);
      return { budgetSaved: true };
    } catch (e) {
      return failed(e, 'budget');
    }
  },

  retention: async ({ request, locals }) => {
    const form = await request.formData();
    const values = {
      transcript: parseDays(field(form, 'transcript', 5), false), aiLog: parseDays(field(form, 'aiLog', 5), false),
      documents: parseDays(field(form, 'documents', 5), true), receipts: parseDays(field(form, 'receipts', 5), true)
    };
    const bad = Object.entries(values).filter(([, v]) => !v.ok).map(([k]) => k);
    if (bad.length) return fail(400, { retentionError: 'aiSettings.keep.bad', retentionBad: bad });
    try {
      await saveRetention(locals.supabase, /** @type {any} */ (Object.fromEntries(Object.entries(values).map(([k, v]) => [k, /** @type {any} */ (v).value]))));
      return { retentionSaved: true };
    } catch (e) {
      return failed(e, 'retention');
    }
  }
};
