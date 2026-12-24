// Signup (spec 3.7, ClientSignup): name, WhatsApp, e-mail, password, consent → code from the letter.
import { fail, redirect } from '@sveltejs/kit';
import business from '#config/business.js';
import features from '#config/features.js';
import { signupStep } from '#lib/server/auth/client-password.js';
import { signPending } from '#lib/server/auth/pending.js';
import { openToken } from '#lib/server/auth/tokens.js';
import { DONE_TOKEN } from '#lib/server/booking/booking-form.js';
import { getLegal } from '#lib/server/content/legal.js';
import { dbConfigured } from '#lib/server/db/connection.js';
import { ipHash } from '#lib/server/security/client-ip.js';
import { field, secretField } from '#lib/server/security/validate.js';

const privacyVersion = (lang) => getLegal('privacy', lang)?.version ?? 1;

/** @type {import('./$types').PageServerLoad} */
export function load({ locals, url }) {
  if (!features.signup) redirect(303, '/login');
  if (locals.client?.kind === 'account') redirect(303, '/account');
  // After booking («Создать кабинет»): name and WhatsApp come prefilled, so the account joins the booking.
  const booked = openToken(DONE_TOKEN, url.searchParams.get('from'));
  const prefill = booked ? { name: String(booked.name ?? ''), whatsapp: String(booked.whatsapp ?? '').replace(business.phoneCountryCode, '') } : null;
  return { privacyVersion: privacyVersion(locals.lang), prefill };
}

/** @type {import('./$types').Actions} */
export const actions = {
  default: async (event) => {
    if (!features.signup) redirect(303, '/login');
    const form = await event.request.formData();
    const values = { name: field(form, 'name', 80), whatsapp: field(form, 'whatsapp', 20), email: field(form, 'email', 254) };
    if (!dbConfigured()) return fail(503, { values, error: 'UNAVAILABLE' });
    const result = await signupStep({
      ...values, password: secretField(form, 'password'), repeat: secretField(form, 'repeat'),
      consent: form.get('consent') !== null, ip: ipHash(event), lang: event.locals.lang,
      privacyVersion: privacyVersion(event.locals.lang)
    });
    if (!result.ok) return fail(400, { values, error: result.error, fields: result.fields ?? {}, params: result.params ?? {} });
    redirect(303, `/signup/verify?t=${encodeURIComponent(signPending(result.pending))}`);
  }
};
