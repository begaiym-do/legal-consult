// Lawyer login, step 2: code from Google Authenticator. «Не спрашивать код 30 дней» is chosen before the check,
// so the new session cookies are written for 30 days or until the browser is closed (spec 3.7).
import { fail, redirect } from '@sveltejs/kit';
import { nextLawyerStep, setKeepDevice } from '#lib/server/auth/lawyer-auth.js';
import { afterLogin, stepUrl } from '#lib/server/auth/cabinet-return.js';
import { confirmWithCode } from '#lib/server/auth/step-up.js';

/** @param {App.Locals} locals @param {URL} url */
function guard(locals, url) {
  const next = nextLawyerStep(locals.lawyer);
  if (next !== '/cabinet/login/verify') redirect(303, next ? stepUrl(next, { next: url.searchParams.get('next') }) : afterLogin(url));
}

/** @type {import('./$types').PageServerLoad} */
export function load({ locals, url }) {
  guard(locals, url);
  return { keep: url.searchParams.get('keep') === '1' || locals.lawyerKeep === true };
}

/** @type {import('./$types').Actions} */
export const actions = {
  default: async (event) => {
    guard(event.locals, event.url);
    const form = await event.request.formData();
    setKeepDevice(event, form.get('keep') === 'on');
    const result = await confirmWithCode(event.locals.supabase, String(form.get('code') ?? ''), event.locals.lawyer?.id);
    if (!result.ok) return fail(400, { error: result.error, params: result.params ?? {} });
    redirect(303, afterLogin(event.url));
  }
};
