// Every request passes, in order: headers → Origin → rate limit → session → language (spec 4.1).
import { sequence } from '@sveltejs/kit/hooks';
import { PUBLIC_SITE_URL } from '$app/env/public';
import { securityHeaders } from '#lib/server/security/headers.js';
import { isOriginAllowed } from '#lib/server/security/origin-check.js';
import { redirect } from '@sveltejs/kit';
import { normalizeLang } from '#lib/i18n/languages.js';
import { readClientSession } from '#lib/server/auth/session.js';
import {
  isPublicCabinetPath, lawyerAuthConfigured, lawyerClient, lawyerState, nextLawyerStep
} from '#lib/server/auth/lawyer-auth.js';
import { stepUrl } from '#lib/server/auth/cabinet-return.js';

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

/**
 * Rate limits are counted per action, where the e-mail or the code is known (server/auth/*,
 * server/security/rate-limit.js): login, codes, signup, reset, booking. Nothing to do for every request.
 */
/** @type {import('@sveltejs/kit').Handle} */
const rateLimit = async ({ event, resolve }) => resolve(event);

/**
 * Who is signed in. Client: cookie __Host-pz_session (server/auth/session.js).
 * Lawyer: only under /cabinet, Supabase with the lawyer's token; every cabinet page and action except
 * login, reset and logout needs AAL2 (code entered) — checked here, so form actions are covered too (spec 3.7).
 */
/** @type {import('@sveltejs/kit').Handle} */
const session = async ({ event, resolve }) => {
  event.locals.client = null;
  event.locals.lawyer = null;
  event.locals.supabase = null;
  const path = event.url.pathname;
  if (path.startsWith('/cabinet') || path.startsWith('/api/cabinet')) {
    if (lawyerAuthConfigured()) {
      event.locals.supabase = lawyerClient(event);
      event.locals.lawyer = await lawyerState(event.locals.supabase);
    }
    if (!isPublicCabinetPath(path)) {
      const next = nextLawyerStep(event.locals.lawyer);
      if (next) {
        if (path.startsWith('/api/')) return new Response('Unauthorized', { status: 401 });
        // The page she opened (the receipt from the letter) opens again after the login.
        redirect(303, stepUrl(next, { next: event.request.method === 'GET' ? path + event.url.search : null }));
      }
    }
  } else if (!path.startsWith('/_app/') && !path.startsWith('/dev/')) {
    event.locals.client = await readClientSession(event.cookies);
  }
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
