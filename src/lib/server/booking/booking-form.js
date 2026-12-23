// /book form: problem, name, WhatsApp and the chosen time (spec 3.1). Field errors are i18n keys; the form error is a FormMessage code.
// The chosen time must be one of the free times shown; the database checks again.
import business from '#config/business.js';
import { normalizeWhatsapp } from '../security/validate.js';

/** Sealed token for «Вы записаны» and the «Создать кабинет» prefill: purpose and lifetime, seconds. */
export const DONE_TOKEN = 'booking-done';
export const DONE_TTL = 24 * 60 * 60;

/**
 * @param {{ problem: string, name: string, whatsapp: string, startsAt: string }} v
 * @param {string[]} freeTimes ISO starts the page offers now
 * @returns {{ ok: true, booking: { problem: string, name: string, whatsapp: string, startsAt: Date } } | { ok: false, error: string, fields: Record<string, string> }}
 */
export function parseBooking(v, freeTimes) {
  const fields = {};
  const problem = v.problem.trim();
  const name = v.name.trim();
  const whatsapp = normalizeWhatsapp(v.whatsapp);
  if (!problem) fields.problem = 'db.error.PROBLEM_REQUIRED';
  else if (problem.length > business.problemMaxLength) fields.problem = 'db.error.PROBLEM_TOO_LONG';
  if (!name) fields.name = 'auth.error.nameRequired';
  if (!whatsapp) fields.whatsapp = 'auth.error.whatsapp';
  if (Object.keys(fields).length) return { ok: false, error: 'FIELDS', fields };
  const startsAt = new Date(v.startsAt);
  if (Number.isNaN(startsAt.getTime()) || !freeTimes.includes(startsAt.toISOString())) return { ok: false, error: 'SLOT_TAKEN', fields: {} };
  return { ok: true, booking: { problem, name, whatsapp: /** @type {string} */ (whatsapp), startsAt } };
}
