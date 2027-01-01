// First login without a linked phone: set up Google Authenticator before the cabinet opens (spec 3.7).
import { error, fail, redirect } from '@sveltejs/kit';
import business from '#config/business.js';
import { translate } from '#lib/i18n/translate.js';
import { nextLawyerStep, setKeepDevice } from '#lib/server/auth/lawyer-auth.js';
import { afterLogin, stepUrl } from '#lib/server/auth/cabinet-return.js';
import { confirmEnroll, pendingEnroll, startEnroll } from '#lib/server/auth/two-factor.js';
import { codeSchema } from '#lib/server/security/validate.js';

/** @param {App.Locals} locals @param {URL} url */
function guard(locals, url) {
  const next = nextLawyerStep(locals.lawyer);
  if (next !== '/cabinet/login/setup') redirect(303, next ? stepUrl(next, { next: url.searchParams.get('next') }) : afterLogin(url));
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, url, request }) {
  guard(locals, url);
  const keep = url.searchParams.get('keep') === '1';
  // After the form was sent the page keeps the device it shows (a new enrolment would cancel it).
  if (request.method === 'POST') return { enroll: null, keep, action: stepUrl('', { keep, next: url.searchParams.get('next') }) };
  const enroll = await startEnroll(locals.supabase, translate(locals.lang, 'security.device.mainName'));
  if (!enroll.ok) error(503, translate(locals.lang, 'lawyer.error.failed'));
  return { enroll: { factorId: enroll.factorId, qr: enroll.qr, secret: enroll.secret }, keep, action: stepUrl('', { keep, next: url.searchParams.get('next') }) };
}

/** @type {import('./$types').Actions} */
export const actions = {
  default: async (event) => {
    guard(event.locals, event.url);
    const form = await event.request.formData();
    const enroll = pendingEnroll(form);
    if (!enroll) redirect(303, event.url.pathname + event.url.search);
    const code = String(form.get('code') ?? '').trim();
    if (!codeSchema(business.authenticatorDigits).safeParse(code).success) return fail(400, { enroll, error: 'WRONG_CODE_FORMAT' });
    if (event.url.searchParams.get('keep') === '1') setKeepDevice(event, true);
    const result = await confirmEnroll(event.locals.supabase, enroll.factorId, code, event.locals.lawyer?.id);
    if (!result.ok) return fail(400, { enroll, error: result.error, params: result.params ?? {} });
    redirect(303, afterLogin(event.url));
  }
};
