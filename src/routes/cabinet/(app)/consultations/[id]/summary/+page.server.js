// «Итоги консультации» (AI page 8, spec 3.12). The lawyer's own token everywhere (RLS, review_summary,
// send_summary); only the job record and the AI draft are written with the secret key (a service task).
// Off and no summary yet: the page does not exist (the site is as before).
import { error, fail } from '@sveltejs/kit';
import { canRun } from '#lib/server/ai/jobs.js';
import { enabledFeatureIds } from '#lib/server/ai/settings.js';
import { listTemplates } from '#lib/server/content/templates.js';
import { DbError } from '#lib/server/db/errors.js';
import {
  SUMMARY_FEATURE, lawyerSummary, reviewAndSend, saveDocument, saveSummary, startManualSummary
} from '#lib/server/db/summaries.js';
import { signalRoom } from '#lib/server/room/signal.js';
import { TRANSLATION_FEATURE, draftSummary, queueSummary, runSummary, translateSummary } from '#lib/server/summary/prepare.js';
import { stepsFromForm } from '#lib/logic/summary.js';

// the AI draft may take up to a minute and a half (Vercel: longer than the usual function time)
export const config = { maxDuration: 180 };

const ID = /^[0-9a-f-]{36}$/;

/** @param {import('@sveltejs/kit').RequestEvent} event */
async function stateOf(event) {
  const sb = event.locals.supabase;
  if (!sb || !ID.test(event.params.id ?? '')) error(404);
  const state = await lawyerSummary(sb, /** @type {string} */ (event.params.id)).catch(() => null);
  if (!state) error(404);
  return { sb, state };
}

/** @param {unknown} e */
const dbFail = (e) => fail(400, { error: e instanceof DbError ? e.key : 'error.generic' });

/** @param {FormData} form */
function textsOf(form) {
  return {
    summary: String(form.get('summary') ?? '').trim().slice(0, 1200),
    steps: stepsFromForm(form),
    document: String(form.get('document') ?? '').trim().slice(0, 12000),
    documentTitle: String(form.get('documentTitle') ?? '').trim().slice(0, 200)
  };
}

/** @type {import('./$types').PageServerLoad} */
export async function load(event) {
  let { sb, state } = await stateOf(event);
  const ai = await enabledFeatureIds();
  const on = ai.includes(SUMMARY_FEATURE);
  if (!on && !state.summary) error(404);
  // the job is normally made at «Завершить»; if it was not (the time ran out, an older consultation), make it now
  if (on && state.consultation.status === 'ended' && !state.summary && !state.job && (await queueSummary(state.consultation.id))) {
    state = (await lawyerSummary(sb, state.consultation.id)) ?? state;
  }
  const job = state.job ? { ...state.job, runnable: canRun(state.job, SUMMARY_FEATURE) } : null;
  return {
    state: { ...state, job },
    // the slot is filled even if the feature was switched off later: a started summary stays reachable
    ai: [SUMMARY_FEATURE],
    templates: listTemplates().map(({ id, title }) => ({ id, title })),
    translate: ai.includes(TRANSLATION_FEATURE),
    canRewrite: on
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  // the page runs the queued job (or «Повторить» after a failure)
  run: async (event) => {
    const { sb, state } = await stateOf(event);
    return { result: await runSummary(sb, event.locals.lawyer, state) };
  },

  // «Написать самому»: empty fields, no AI
  manual: async (event) => {
    const { sb, state } = await stateOf(event);
    try {
      await startManualSummary(sb, state.consultation.id);
    } catch (e) {
      return dbFail(e);
    }
    return { ok: true };
  },

  // «Другой шаблон»: the AI rewrites only the document; the summary and steps stay as the lawyer left them
  template: async (event) => {
    const { sb, state } = await stateOf(event);
    const template = String((await event.request.formData()).get('template') ?? '');
    if (!state.summary || state.summary.status === 'sent' || !listTemplates().some((x) => x.id === template)) {
      return fail(400, { error: 'summary.error.template' });
    }
    const d = await draftSummary(sb, event.locals.lawyer, state.consultation, template);
    if (!d) return fail(400, { error: 'summary.error.template' });
    try {
      await saveDocument(sb, state.consultation.id, d);
    } catch (e) {
      return dbFail(e);
    }
    return { rewritten: { document: d.document, documentTitle: d.documentTitle, template: d.template } };
  },

  save: async (event) => {
    const { sb, state } = await stateOf(event);
    try {
      await saveSummary(sb, state.consultation.id, textsOf(await event.request.formData()));
    } catch (e) {
      return dbFail(e);
    }
    return { saved: true };
  },

  // «Я проверил» + «Отправить клиенту» (+ Kyrgyz translation of the checked text, if asked)
  send: async (event) => {
    const { sb, state } = await stateOf(event);
    const form = await event.request.formData();
    const v = textsOf(form);
    if (!v.summary) return fail(400, { error: 'summary.error.empty' });
    if (form.get('reviewed') !== 'on') return fail(400, { error: 'summary.error.review' });
    let translation = null;
    if (form.get('ky') === 'on') {
      translation = await translateSummary(event.locals.lawyer, state.consultation.id, v.summary, v.steps);
      if (!translation) {
        await saveSummary(sb, state.consultation.id, v).catch(() => {});
        return fail(400, { error: 'summary.error.translate' });
      }
    }
    try {
      await saveSummary(sb, state.consultation.id, { ...v, translation });
      await reviewAndSend(sb, state.consultation.id);
    } catch (e) {
      return dbFail(e);
    }
    // only a «something changed» signal: an open client page asks its server again (no text goes through it)
    if (state.consultation.slug) await signalRoom(state.consultation.slug);
    return { sent: true };
  }
};
