// «Изменить почту» / «Изменить пароль» (stage 11): the form, then the code from the letter (?t=… in the address).
// Only with a cabinet session and only while config/features.js has accountChanges: true.
import { error, fail, redirect } from '@sveltejs/kit';
import features from '#config/features.js';
import { finishChange, readChange, resendChange, signChange, startChange } from '#lib/server/auth/account-change.js';
import { SESSION_COOKIE } from '#lib/server/auth/session.js';
import { tokenHash } from '#lib/server/auth/tokens.js';
import { accountOf } from '#lib/server/db/client-access.js';
import { field, secretField } from '#lib/server/security/validate.js';

const KINDS = ['email', 'password'];

function who({ params, locals }) {
  if (!features.accountChanges || !KINDS.includes(params.kind)) error(404);
  if (locals.client?.kind !== 'account') redirect(303, '/login');
  return { kind: /** @type {'email' | 'password'} */ (params.kind), clientId: locals.client.clientId, name: locals.client.name };
}

/** @type {import('./$types').PageServerLoad} */
export async function load(event) {
  const { kind, clientId } = who(event);
  const token = event.url.searchParams.get('t');
  if (token) {
    const step = readChange(kind, token, clientId);
    if (!step) redirect(303, `/account/change/${kind}`);
    return { kind, step: 'code', token, sentTo: step.sentTo, resendAt: step.resendAt, email: '' };
  }
  const account = await accountOf(clientId).catch(() => null);
  return { kind, step: 'form', token: null, sentTo: '', resendAt: null, email: account?.email ?? '' };
}

/** @type {import('./$types').Actions} */
export const actions = {
  start: async (event) => {
    const { kind, clientId, name } = who(event);
    const form = await event.request.formData();
    const value = kind === 'email' ? field(form, 'value', 254) : secretField(form, 'value');
    const result = await startChange({
      clientId, name, kind, current: secretField(form, 'current'), value, repeat: secretField(form, 'repeat'), lang: event.locals.lang
    });
    if (!result.ok) return fail(400, { ...result, value: kind === 'email' ? value : '' });
    redirect(303, `/account/change/${kind}?t=${encodeURIComponent(signChange(kind, clientId, result.sentTo))}`);
  },
  check: async (event) => {
    const { kind, clientId, name } = who(event);
    const form = await event.request.formData();
    if (!readChange(kind, field(form, 't', 2000), clientId)) return fail(400, { error: 'STEP_EXPIRED' });
    const session = event.cookies.get(SESSION_COOKIE);
    const result = await finishChange({
      clientId, name, kind, code: field(form, 'code', 20), keepTokenHash: session ? tokenHash(session) : null,
      lang: event.locals.lang, origin: event.url.origin
    });
    if (!result.ok) return fail(400, { error: result.error, params: result.params ?? {} });
    redirect(303, `/account?changed=${kind}`);
  },
  resend: async (event) => {
    const { kind, clientId, name } = who(event);
    const form = await event.request.formData();
    if (!readChange(kind, field(form, 't', 2000), clientId)) return fail(400, { error: 'STEP_EXPIRED' });
    const sent = await resendChange({ clientId, name, kind, lang: event.locals.lang });
    if (!sent.ok) return fail(400, { error: sent.error, params: sent.params ?? {} });
    return { resent: true };
  }
};
