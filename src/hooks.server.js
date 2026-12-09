// Every request passes, in order: headers → Origin → rate limit → session → language (spec 4.1).
import { sequence } from '@sveltejs/kit/hooks';
import { PUBLIC_SITE_URL } from '$app/env/public';
import { securityHeaders } from '#lib/server/security/headers.js';
import { isOriginAllowed } from '#lib/server/security/origin-check.js';
import { normalizeLang } from '#lib/i18n/languages.js';

/** @type {import('@sveltejs/kit').Handle} */
const headers = async ({ event, resolve }) => {
  const response = await resolve(event);
  for (const [name, value] of Object.entries(securityHeaders(event.url.pathname))) {
    response.headers.set(name, value);
  }
  return response;
};

/** @type {import('@sveltejs/kit').Handle} */
const origin = async ({ event, resolve }) => {
  if (!isOriginAllowed(event.request, event.url, [PUBLIC_SITE_URL])) {
    return new Response('Forbidden: cross-site request', { status: 403 });
  }
  return resolve(event);
};

/** Rate limits are applied per action (login, code, booking…) with server/security/rate-limit.js — stage 3 and later. */
/** @type {import('@sveltejs/kit').Handle} */
const rateLimit = async ({ event, resolve }) => resolve(event);

/** Client or lawyer session: wired up in stage 3 (server/auth/session.js). */
/** @type {import('@sveltejs/kit').Handle} */
const session = async ({ event, resolve }) => {
  event.locals.client = null;
  event.locals.lawyer = null;
  return resolve(event);
};

/** @type {import('@sveltejs/kit').Handle} */
const language = async ({ event, resolve }) => {
  const lang = normalizeLang(event.cookies.get('pz_lang'));
  event.locals.lang = lang;
  return resolve(event, {
    transformPageChunk: ({ html }) => html.replace('%lang%', lang)
  });
};

export const handle = sequence(headers, origin, rateLimit, session, language);
