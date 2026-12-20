// New password by the link from the letter (ClientResetNew). All earlier sessions of the client end.
import { fail, redirect } from '@sveltejs/kit';
import { setNewPassword } from '#lib/server/auth/password-reset.js';
import { openToken } from '#lib/server/auth/tokens.js';
import { secretField } from '#lib/server/security/validate.js';

const emailOf = (url) => String(openToken('reset-email', url.searchParams.get('for'))?.e ?? '');

/** @type {import('./$types').PageServerLoad} */
export function load({ url }) {
  return { email: emailOf(url) };
}

/** @type {import('./$types').Actions} */
export const actions = {
  default: async ({ request, params, url }) => {
    const form = await request.formData();
    const result = await setNewPassword({
      token: params.token, email: emailOf(url), password: secretField(form, 'password'), repeat: secretField(form, 'repeat')
    });
    if (!result.ok) return fail(400, { error: result.error, fields: result.fields ?? {} });
    redirect(303, '/reset/done');
  }
};
