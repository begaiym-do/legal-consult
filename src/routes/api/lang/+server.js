// RU / KY switch: stores the choice in the pz_lang cookie and returns to the same page.
import { redirect } from '@sveltejs/kit';
import { setCookie } from '#lib/server/cookies.js';
import { normalizeLang } from '#lib/i18n/languages.js';

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, cookies }) {
  const form = await request.formData();
  setCookie(cookies, 'pz_lang', normalizeLang(String(form.get('lang') ?? '')));
  const back = String(form.get('back') ?? '/');
  // Only same-site relative paths: never redirect to another site.
  redirect(303, /^\/(?![/\\])/.test(back) ? back : '/');
}
