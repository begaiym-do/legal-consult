// «Забыли пароль?» of the lawyer: e-mail → letter with a link → new password → all sessions end (spec 3.7).
// No mockup: the same cards as the client reset (ClientReset, ClientResetNew).
import { fail } from '@sveltejs/kit';
import { maskEmail } from '#lib/server/auth/pending.js';
import { requestLawyerReset, setLawyerPassword } from '#lib/server/auth/lawyer-auth.js';
import { openToken } from '#lib/server/auth/tokens.js';
import { field, secretField } from '#lib/server/security/validate.js';

const emailOf = (url) => String(openToken('lawyer-reset-email', url.searchParams.get('for'))?.e ?? '');

/** @type {import('./$types').PageServerLoad} */
export function load({ url }) {
  const token = url.searchParams.get('token') ?? '';
  return { token, email: token ? emailOf(url) : '' };
}

/** @type {import('./$types').Actions} */
export const actions = {
  request: async ({ request, url, locals }) => {
    const form = await request.formData();
    const email = field(form, 'email', 254);
    const result = await requestLawyerReset({ email, origin: url.origin, lang: locals.lang });
    if (!result.ok) return fail(400, { email, error: result.error, params: result.params ?? {} });
    return { email, masked: maskEmail(email), sent: true };
  },
  password: async ({ request, url, locals }) => {
    const form = await request.formData();
    const result = await setLawyerPassword(locals.supabase, {
      token: url.searchParams.get('token') ?? '', email: emailOf(url),
      password: secretField(form, 'password'), repeat: secretField(form, 'repeat')
    });
    if (!result.ok) return fail(400, { error: result.error, fields: result.fields ?? {} });
    return { changed: true };
  }
};
