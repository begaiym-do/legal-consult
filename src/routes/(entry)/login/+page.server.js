// Client login, step 1: e-mail and password (spec 3.7). On success a code is sent and step 2 opens.
import { fail, redirect } from '@sveltejs/kit';
import { passwordStep } from '#lib/server/auth/client-password.js';
import { signPending } from '#lib/server/auth/pending.js';
import { dbConfigured } from '#lib/server/db/connection.js';
import { ipHash } from '#lib/server/security/client-ip.js';
import { field, secretField } from '#lib/server/security/validate.js';

/** @type {import('./$types').PageServerLoad} */
export function load({ locals }) {
  if (locals.client?.kind === 'account') redirect(303, '/account');
  return {};
}

/** @type {import('./$types').Actions} */
export const actions = {
  default: async (event) => {
    const form = await event.request.formData();
    const email = field(form, 'email', 254);
    if (!dbConfigured()) return fail(503, { email, error: 'UNAVAILABLE' });
    const result = await passwordStep({ email, password: secretField(form, 'password'), ip: ipHash(event), lang: event.locals.lang });
    if (!result.ok) return fail(400, { email, error: result.error, params: result.params ?? {} });
    const to = result.pending.purpose === 'signup' ? '/signup/verify' : '/login/code';
    redirect(303, `${to}?t=${encodeURIComponent(signPending(result.pending))}`);
  }
};
