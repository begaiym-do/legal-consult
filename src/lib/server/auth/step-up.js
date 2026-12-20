// Repeated code for important actions (spec 3.6, 3.7): requisites, removing a device. A fresh code puts a new
// «totp» time into the session; the database accepts such actions only within 5 minutes of it (totp_fresh).
import business from '#config/business.js';
import { codeSchema } from '../security/validate.js';
import { verifyAnyDevice } from './two-factor.js';

/** @returns {Promise<{ ok: true } | { ok: false, error: string }>} */
export async function confirmWithCode(supabase, code, userId) {
  if (!codeSchema(business.authenticatorDigits).safeParse(code).success) return { ok: false, error: 'WRONG_CODE_FORMAT' };
  return verifyAnyDevice(supabase, code.trim(), userId);
}
