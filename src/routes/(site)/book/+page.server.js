// Booking without an account (spec 3.1, BookRequest; question 11): problem, name, WhatsApp, a free time.
// Clicking a time signs the agreement. Server side with the secret key; the database checks everything again.
import { fail, redirect } from '@sveltejs/kit';
import business from '#config/business.js';
import { sealToken } from '#lib/server/auth/tokens.js';
import { DONE_TOKEN, DONE_TTL, parseBooking } from '#lib/server/booking/booking-form.js';
import { getLegal } from '#lib/server/content/legal.js';
import { bookConsultation, canBook, lockDetails } from '#lib/server/db/booking.js';
import { dbConfigured, serverDb } from '#lib/server/db/connection.js';
import { recordConsent } from '#lib/server/db/consents.js';
import { DbError } from '#lib/server/db/errors.js';
import { busyTimes, getSchedule } from '#lib/server/db/schedule.js';
import { availableSlots } from '#lib/logic/available-slots.js';
import { ipHash } from '#lib/server/security/client-ip.js';
import { hitRateLimit } from '#lib/server/security/rate-limit.js';
import { field } from '#lib/server/security/validate.js';
import { enabledFeatureIds } from '#lib/server/ai/settings.js';
import { parseIntake } from '#lib/server/booking/intake-form.js';
import { saveIntake } from '#lib/server/db/intake.js';


async function freeDays() {
  const db = serverDb();
  const schedule = await getSchedule(db);
  if (!schedule) return { schedule: null, days: [] };
  const now = new Date();
  const busy = await busyTimes(db, now, new Date(now.getTime() + (schedule.rules.daysAhead + 1) * 86400000));
  return { schedule, days: availableSlots({ ...schedule, busy, now }) };
}

/** The AI helper's part of a booking: consent and the full story. Never stops the booking itself. */
async function saveHelper(intake, done, problem) {
  try {
    if (intake.aiConsent) {
      const consent = getLegal('consents/ai-text', 'ru');
      if (consent) await recordConsent(done.clientId, 'ai_text', consent.version, done.consultationId);
    }
    if (intake.story && intake.story !== problem) {
      await saveIntake({ consultationId: done.consultationId, story: intake.story, shortVersion: intake.shortVersion, answers: intake.answers, topic: intake.topic });
    }
  } catch {
    // The booking is made; the helper's extras are lost, not the consultation.
  }
}

const agreement = (lang) => {
  const doc = getLegal('agreement', lang);
  return doc ? { version: doc.version, parts: doc.parts, fallback: doc.fallback } : null;
};

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const doc = agreement(locals.lang);
  if (!dbConfigured()) return { days: [], agreement: doc, ai: [], loadError: 'UNAVAILABLE' };
  try {
    const [{ schedule, days }, ai] = await Promise.all([freeDays(), enabledFeatureIds()]);
    return { days, agreement: doc, ai, loadError: schedule ? null : 'SETTINGS_MISSING' };
  } catch {
    return { days: [], agreement: doc, ai: [], loadError: 'UNAVAILABLE' };
  }
}

/** @type {import('./$types').Actions} */
export const actions = {
  default: async (event) => {
    const form = await event.request.formData();
    const intake = parseIntake(form);
    const values = {
      problem: field(form, 'problem', 400), name: field(form, 'name', 80), whatsapp: field(form, 'whatsapp', 30),
      story: intake.story, aiConsent: intake.aiConsent ? 'on' : ''
    };
    const doc = agreement(event.locals.lang);
    if (!dbConfigured() || !doc) return fail(503, { values, error: 'UNAVAILABLE' });
    try {
      if (!(await hitRateLimit('bookingPerIp', ipHash(event))).allowed) return fail(429, { values, error: 'TOO_OFTEN' });
      const { schedule, days } = await freeDays();
      if (!schedule) return fail(503, { values, error: 'SETTINGS_MISSING' });
      const parsed = parseBooking({ ...values, startsAt: field(form, 'startsAt', 40) }, days.flatMap((d) => d.slots.map((s) => s.startsAt)));
      if (!parsed.ok) return fail(400, { values, error: parsed.error, fields: parsed.fields, params: { max: business.problemMaxLength, prefix: business.phoneCountryCode } });
      const b = parsed.booking;
      if (!(await hitRateLimit('bookingPerPhone', b.whatsapp)).allowed) return fail(429, { values, error: 'TOO_OFTEN' });
      if (!(await canBook(b.whatsapp))) return fail(409, { values, locked: await lockDetails(b.whatsapp) });
      const minutes = schedule.rules.slotMinutes;
      const done = await bookConsultation({ ...b, minutes, agreementVersion: doc.version });
      await recordConsent(done.clientId, 'agreement', doc.version, done.consultationId);
      await saveHelper(intake, done, b.problem);
      const token = sealToken(DONE_TOKEN, {
        startsAt: b.startsAt.toISOString(), minutes, name: b.name, whatsapp: b.whatsapp,
        consultationId: done.consultationId, clientId: done.clientId, ai: intake.aiConsent
      }, DONE_TTL);
      redirect(303, `/book/done?t=${encodeURIComponent(token)}`);
    } catch (e) {
      if (!(e instanceof DbError)) throw e;
      if (e.code === 'BOOKING_LOCKED') return fail(409, { values, locked: {} });
      const s = await getSchedule(serverDb()).catch(() => null);
      return fail(409, { values, error: e.code, params: { hours: s?.rules.minHoursBefore ?? '', days: s?.rules.daysAhead ?? '', max: business.problemMaxLength } });
    }
  }
};
