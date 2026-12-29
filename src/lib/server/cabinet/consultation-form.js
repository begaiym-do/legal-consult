// «Новая консультация» (CabinetMain): checks what the lawyer typed. Errors are i18n keys per field;
// what was typed is returned so the form keeps it (rule: entered data is never wiped).
import business from '#config/business.js';
import features from '#config/features.js';
import { siteTimeToDate } from '#lib/logic/site-time.js';
import { normalizeWhatsapp } from '../security/validate.js';

export const CHANNELS = ['settings', 'video', 'audio', 'whatsapp'];
export const DOC_URL = /^https:\/\/docs\.google\.com\/\S+$/;
// A consultation may start a little in the past (typed during a call), not hours ago.
const PAST_GRACE_MS = 60 * 60 * 1000;

/**
 * @param {FormData} form
 * @param {{ now?: number, autoCreateDocument?: boolean }} [opts]
 */
export function parseConsultationForm(form, { now = Date.now(), autoCreateDocument = features.autoCreateDocument } = {}) {
  const raw = (k, max) => String(form.get(k) ?? '').trim().slice(0, max);
  const values = {
    name: raw('name', 80), whatsapp: raw('whatsapp', 30), date: raw('date', 10), time: raw('time', 5),
    minutes: raw('minutes', 3), channel: raw('channel', 10), topic: raw('topic', 120), docUrl: raw('docUrl', 500)
  };
  /** @type {Record<string, string>} */
  const fields = {};
  if (!values.name) fields.name = 'consultations.error.name';
  const whatsapp = normalizeWhatsapp(values.whatsapp);
  if (!whatsapp) fields.whatsapp = 'auth.error.whatsapp';
  const startsAt = siteTimeToDate(values.date, values.time);
  if (!startsAt) fields.date = 'consultations.error.date';
  else if (startsAt.getTime() < now - PAST_GRACE_MS) fields.date = 'consultations.error.past';
  const minutes = Number(values.minutes);
  if (!business.durations.includes(minutes)) fields.minutes = 'consultations.error.minutes';
  if (!CHANNELS.includes(values.channel)) fields.channel = 'consultations.error.channel';
  if (values.docUrl ? !DOC_URL.test(values.docUrl) : !autoCreateDocument) fields.docUrl = 'consultations.error.doc';
  if (Object.keys(fields).length) return { ok: false, values, fields };
  return {
    ok: true,
    values,
    consultation: {
      name: values.name, whatsapp: /** @type {string} */ (whatsapp), startsAt: /** @type {Date} */ (startsAt), minutes,
      topic: values.topic, docUrl: values.docUrl, channel: values.channel === 'settings' ? null : values.channel
    }
  };
}
