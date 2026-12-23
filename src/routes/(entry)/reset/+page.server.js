// «Забыли пароль» (spec 3.7): e-mail → a one-time link for 1 hour. Same answer for any e-mail.
import { fail } from '@sveltejs/kit';
import { PUBLIC_SITE_URL } from '$app/env/public';
import business from '#config/business.js';
import { maskEmail } from '#lib/server/auth/pending.js';
import { requestReset } from '#lib/server/auth/password-reset.js';
import { dbConfigured } from '#lib/server/db/connection.js';
import { ipHash } from '#lib/server/security/client-ip.js';
import { field } from '#lib/server/security/validate.js';

/** @type {import('./$types').Actions} */
export const actions = {
  default: async (event) => {
    const form = await event.request.formData();
    const email = field(form, 'email', 254);
    if (!dbConfigured()) return fail(503, { email, error: 'UNAVAILABLE' });
    const result = await requestReset({ email, ip: ipHash(event), lang: event.locals.lang, origin: PUBLIC_SITE_URL || event.url.origin });
    const resendAt = new Date(Date.now() + business.emailCodeResendSeconds * 1000).toISOString();
    if (!result.ok && result.error === 'EMAIL') return fail(400, { email, error: 'FIELDS', params: { count: 1 } });
    if (!result.ok) return fail(400, { email, masked: maskEmail(email), sent: result.error !== 'MAIL', resendAt, error: result.error, params: result.params ?? {} });
    return { email, masked: maskEmail(email), sent: true, resendAt };
  }
};
