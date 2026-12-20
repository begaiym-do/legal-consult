// Lawyer login (spec 3.7): Supabase Auth with the lawyer's own token (@supabase/ssr), so the database checks
// the rights itself (RLS, AAL2). Cookies only through server/cookies.js: httpOnly, and either until the browser
// is closed or 30 days with «Не спрашивать код на этом устройстве» (cookie __Host-pz_lawyer_keep).
import { createServerClient } from '@supabase/ssr';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '$app/env/public';
import business from '#config/business.js';
import { deleteCookie, setCookie } from '../cookies.js';
import { serverDb } from '../db/connection.js';
import { MailError, sendLetter } from '../email.js';
import { hitRateLimit } from '../security/rate-limit.js';
import { emailSchema } from '../security/validate.js';
import { passwordOk } from '#lib/logic/password-rules.js';
import { sealToken } from './tokens.js';

export const KEEP_COOKIE = '__Host-pz_lawyer_keep';

/** Paths of the cabinet open without a login. Everything else under /cabinet needs AAL2. */
export const PUBLIC_CABINET_PATHS = ['/cabinet/login', '/cabinet/reset-password', '/cabinet/logout'];

export const lawyerAuthConfigured = () => Boolean(PUBLIC_SUPABASE_URL && PUBLIC_SUPABASE_PUBLISHABLE_KEY);

/** Is this path open without the code? /cabinet/login and everything below it, the reset and logout. */
export const isPublicCabinetPath = (path) =>
  PUBLIC_CABINET_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

/**
 * Supabase client for one request, working with the lawyer's cookies.
 * @param {import('@sveltejs/kit').RequestEvent} event
 */
export function lawyerClient(event) {
  event.locals.lawyerKeep ??= event.cookies.get(KEEP_COOKIE) === '1';
  return createServerClient(/** @type {string} */ (PUBLIC_SUPABASE_URL), /** @type {string} */ (PUBLIC_SUPABASE_PUBLISHABLE_KEY), {
    cookies: {
      getAll: () => event.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value, options } of list) {
          const removing = options?.maxAge === 0 || value === '';
          setCookie(event.cookies, name, value, removing ? { maxAge: 0 } : { session: !event.locals.lawyerKeep });
        }
      }
    }
  });
}

/** Remember the choice «Не спрашивать код 30 дней» before the session cookies are written. */
export function setKeepDevice(event, keep) {
  event.locals.lawyerKeep = keep;
  if (keep) setCookie(event.cookies, KEEP_COOKIE, '1');
  else deleteCookie(event.cookies, KEEP_COOKIE);
}

/**
 * Who is signed in and how far: null — nobody (or not the lawyer).
 * aal: 'aal1' after the password, 'aal2' after the code. hasFactor: Google Authenticator is set up.
 * @param {import('@supabase/supabase-js').SupabaseClient} supabase
 */
export async function lawyerState(supabase) {
  const { data, error } = await supabase.auth.getUser();
  const user = data?.user;
  if (error || !user || user.app_metadata?.role !== 'lawyer') return null;
  const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const factors = (user.factors ?? []).filter((f) => f.factor_type === 'totp' && f.status === 'verified');
  return { id: user.id, email: user.email ?? '', aal: level?.currentLevel ?? 'aal1', hasFactor: factors.length > 0 };
}

/** Where the lawyer must go now, or null if the cabinet is open. */
export function nextLawyerStep(state) {
  if (!state) return '/cabinet/login';
  if (state.aal === 'aal2') return null;
  return state.hasFactor ? '/cabinet/login/verify' : '/cabinet/login/setup';
}

/**
 * Password step. 5 tries per 15 minutes per e-mail (config/security.js). Wrong e-mail, wrong password
 * and «not the lawyer» give the same answer.
 * @returns {Promise<{ ok: true, next: string } | { ok: false, error: string, params?: Record<string, unknown> }>}
 */
export async function lawyerPasswordStep(supabase, { email, password }) {
  const parsed = emailSchema.safeParse(email);
  const limit = await hitRateLimit('lawyerPassword', parsed.success ? parsed.data : email);
  if (!limit.allowed) return { ok: false, error: 'LOCKED', params: { until: limit.resetAt } };
  if (!parsed.success || !password) return { ok: false, error: 'WRONG_PASSWORD' };
  const { error } = await supabase.auth.signInWithPassword({ email: parsed.data, password });
  if (error) return { ok: false, error: 'WRONG_PASSWORD' };
  const state = await lawyerState(supabase);
  if (!state) {
    await supabase.auth.signOut({ scope: 'local' });
    return { ok: false, error: 'WRONG_PASSWORD' };
  }
  return { ok: true, next: nextLawyerStep(state) ?? '/cabinet' };
}

/**
 * «Забыли пароль?» of the lawyer. The link is made by the server (secret key) and sent by our own letter,
 * so no extra cookie and no Supabase e-mail settings are needed. Same answer for any e-mail.
 */
export async function requestLawyerReset({ email, origin, lang }) {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return { ok: false, error: 'EMAIL' };
  const limit = await hitRateLimit('resetPerEmail', parsed.data);
  if (!limit.allowed) return { ok: false, error: 'TOO_MANY', params: { until: limit.resetAt } };
  const { data, error } = await serverDb().auth.admin.generateLink({ type: 'recovery', email: parsed.data });
  if (error || data?.user?.app_metadata?.role !== 'lawyer' || !data.properties?.hashed_token) return { ok: true };
  const forEmail = sealToken('lawyer-reset-email', { e: parsed.data }, business.passwordResetHours * 3600);
  const url = `${origin}/cabinet/reset-password?token=${encodeURIComponent(data.properties.hashed_token)}&for=${encodeURIComponent(forEmail)}`;
  try {
    await sendLetter({ to: parsed.data, kind: 'lawyerReset', layout: 'link', lang, params: { url, hours: business.passwordResetHours } });
  } catch (e) {
    if (e instanceof MailError) return { ok: false, error: 'MAIL' };
    throw e;
  }
  return { ok: true };
}

/** New lawyer password by the link. All sessions end; then the usual login with the code. */
export async function setLawyerPassword(supabase, { token, password, repeat, email }) {
  if (!passwordOk(password, email)) return { ok: false, error: 'FIELDS', fields: { password: 'auth.error.passwordRules' } };
  if (password !== repeat) return { ok: false, error: 'FIELDS', fields: { repeat: 'auth.error.passwordsDiffer' } };
  const { data, error } = await supabase.auth.verifyOtp({ token_hash: token, type: 'recovery' });
  if (error || data?.user?.app_metadata?.role !== 'lawyer') return { ok: false, error: 'LINK_INVALID' };
  const update = await supabase.auth.updateUser({ password });
  await supabase.auth.signOut({ scope: 'global' });
  if (update.error) return { ok: false, error: 'UPDATE_FAILED' };
  return { ok: true };
}
