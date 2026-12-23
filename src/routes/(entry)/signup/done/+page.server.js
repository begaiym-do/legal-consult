// «Кабинет создан» (ClientSignupDone): shown once after the e-mail is confirmed.
import { redirect } from '@sveltejs/kit';
import { openToken } from '#lib/server/auth/tokens.js';

/** @type {import('./$types').PageServerLoad} */
export function load({ url, locals }) {
  const data = openToken('signup-done', url.searchParams.get('t'));
  if (!data || locals.client?.kind !== 'account') redirect(303, '/account');
  return { email: String(data.e) };
}
