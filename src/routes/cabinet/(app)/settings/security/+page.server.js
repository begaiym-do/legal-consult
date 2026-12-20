// Settings → Безопасность (CabinetSettingsSecurityOn): linked devices, add one, unbind one with a fresh code.
import { fail } from '@sveltejs/kit';
import business from '#config/business.js';
import { translate } from '#lib/i18n/translate.js';
import { confirmWithCode } from '#lib/server/auth/step-up.js';
import { MAX_DEVICES, confirmEnroll, devices, pendingEnroll, removeDevice, startEnroll } from '#lib/server/auth/two-factor.js';
import { codeSchema } from '#lib/server/security/validate.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  return { devices: await devices(locals.supabase) };
}

/** @type {import('./$types').Actions} */
export const actions = {
  add: async ({ locals }) => {
    const enroll = await startEnroll(locals.supabase, translate(locals.lang, 'security.device.spareName'));
    if (!enroll.ok) return fail(400, { error: enroll.error, params: { max: MAX_DEVICES } });
    return { enroll: { factorId: enroll.factorId, qr: enroll.qr, secret: enroll.secret } };
  },
  confirm: async ({ request, locals }) => {
    const form = await request.formData();
    const enroll = pendingEnroll(form);
    if (!enroll) return fail(400, { error: 'ENROLL_FAILED' });
    const code = String(form.get('code') ?? '').trim();
    if (!codeSchema(business.authenticatorDigits).safeParse(code).success) return fail(400, { enroll, error: 'WRONG_CODE_FORMAT' });
    const result = await confirmEnroll(locals.supabase, enroll.factorId, code, locals.lawyer?.id);
    if (!result.ok) return fail(400, { enroll, error: result.error, params: result.params ?? {} });
    return { added: true };
  },
  remove: async ({ request, locals }) => {
    const form = await request.formData();
    const factorId = String(form.get('factorId') ?? '');
    const check = await confirmWithCode(locals.supabase, String(form.get('code') ?? ''), locals.lawyer?.id);
    if (!check.ok) return fail(400, { removing: factorId, error: check.error, params: check.params ?? {} });
    const result = await removeDevice(locals.supabase, factorId);
    if (!result.ok) return fail(400, { removing: factorId, error: result.error });
    return { removed: true };
  }
};
