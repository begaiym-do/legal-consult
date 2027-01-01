// Lawyer login, step 1: e-mail and password (spec 3.7). Then the code (or the first setup of the app).
import { fail, redirect } from '@sveltejs/kit';
import { lawyerAuthConfigured, lawyerPasswordStep, nextLawyerStep } from '#lib/server/auth/lawyer-auth.js';
import { field, secretField } from '#lib/server/security/validate.js';
import { afterLogin, stepUrl } from '#lib/server/auth/cabinet-return.js';

/** @type {import('./$types').PageServerLoad} */
export function load({ locals, url }) {
  const next = url.searchParams.get('next');
  if (locals.lawyer) {
    const step = nextLawyerStep(locals.lawyer);
    redirect(303, step ? stepUrl(step, { next }) : afterLogin(url));
  }
  return {};
}

/** @type {import('./$types').Actions} */
export const actions = {
  default: async ({ request, locals, url }) => {
    const form = await request.formData();
    const email = field(form, 'email', 254);
    const remember = form.get('remember') === 'on';
    if (!lawyerAuthConfigured() || !locals.supabase) return fail(503, { email, remember, error: 'UNAVAILABLE' });
    const result = await lawyerPasswordStep(locals.supabase, { email, password: secretField(form, 'password') });
    if (!result.ok) return fail(400, { email, remember, error: result.error, params: result.params ?? {} });
    redirect(303, stepUrl(result.next, { keep: remember, next: url.searchParams.get('next') }));
  }
};
