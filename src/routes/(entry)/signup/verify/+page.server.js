// Signup, step 2: the code that confirms the e-mail. Then the cabinet opens and «Кабинет создан» is shown.
import { fail, redirect } from '@sveltejs/kit';
import business from '#config/business.js';
import { checkCode, sendEmailCode } from '#lib/server/auth/email-code.js';
import { maskEmail, readPending } from '#lib/server/auth/pending.js';
import { startClientSession } from '#lib/server/auth/session.js';
import { sealToken } from '#lib/server/auth/tokens.js';
import { field } from '#lib/server/security/validate.js';

/** @type {import('./$types').PageServerLoad} */
export function load({ url }) {
  const token = url.searchParams.get('t');
  const pending = readPending('signup', token);
  if (!pending) redirect(303, '/signup');
  return { token, email: maskEmail(pending.email), resendAt: pending.resendAt };
}

/** @type {import('./$types').Actions} */
export const actions = {
  check: async ({ request, cookies }) => {
    const form = await request.formData();
    const pending = readPending('signup', field(form, 't', 2000));
    if (!pending) return fail(400, { error: 'STEP_EXPIRED' });
    const result = await checkCode(pending, field(form, 'code', 20));
    if (!result.ok) return fail(400, { error: result.error, params: result.params ?? {} });
    await startClientSession(cookies, { clientId: pending.clientId, remember: false });
    redirect(303, `/signup/done?t=${encodeURIComponent(sealToken('signup-done', { e: pending.email }, 30 * 60))}`);
  },
  resend: async ({ request, locals }) => {
    const form = await request.formData();
    const pending = readPending('signup', field(form, 't', 2000));
    if (!pending) return fail(400, { error: 'STEP_EXPIRED' });
    const sent = await sendEmailCode(pending, locals.lang);
    if (!sent.ok) return fail(400, { error: sent.error, params: sent.params ?? {} });
    return { resent: true, resendAt: new Date(Date.now() + business.emailCodeResendSeconds * 1000).toISOString() };
  }
};
