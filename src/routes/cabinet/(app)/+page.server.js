// CabinetMain: the lawyer's consultations. Every call goes with the lawyer's own client (locals.supabase),
// so RLS and require_lawyer() check access in the database, not only here (rule 8).
import { fail } from '@sveltejs/kit';
import { parseConsultationForm } from '#lib/server/cabinet/consultation-form.js';
import { accountMessage, cancelMessage, roomMessage } from '#lib/server/cabinet/client-messages.js';
import {
  cancelConsultation, connectionSettings, createConsultation, getConsultation, listConsultations, moveConsultation, resetRoomCode
} from '#lib/server/db/consultations.js';
import { CANCEL_REASON_MAX } from '#lib/logic/cancel-message.js';
import { endCalls } from '#lib/server/video/provider.js';
import { DbError } from '#lib/server/db/errors.js';
import { consultationSummary } from '#lib/logic/consultation-summary.js';
import { enabledFeatureIds } from '#lib/server/ai/settings.js';
import { slotData } from '#lib/server/ai/slot-data.js';

const dbFail = (e) => fail(e instanceof DbError ? (e.code === 'FORBIDDEN' ? 403 : 400) : 500, { error: e instanceof DbError ? e.code : 'UNAVAILABLE' });

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, url }) {
  const settings = await connectionSettings(locals.supabase);
  let list = { upcoming: [], past: [] };
  let loadError = null;
  try {
    list = await listConsultations(locals.supabase);
  } catch (e) {
    loadError = e instanceof DbError ? e.code : 'UNAVAILABLE';
  }
  const ai = await enabledFeatureIds();
  return {
    ...list, settings, loadError, summary: consultationSummary(list.upcoming), origin: url.origin, ai,
    // Streamed: the list shows at once, the AI block comes when ready.
    requestsSlot: slotData('cabinet.requests', ai, { supabase: locals.supabase, lawyer: locals.lawyer }),
    // stage 9: the summary status of past consultations (streamed too)
    pastSlot: slotData('cabinet.consultation.after', ai, { slot: 'cabinet.consultation.after', supabase: locals.supabase, ids: list.past.map((c) => c.id) }),
    // stage 12: «Суть от ИИ» in the cards of upcoming consultations (streamed too)
    gistSlot: slotData('cabinet.consultation.card', ai, { supabase: locals.supabase, lawyer: locals.lawyer, lang: locals.lang, ids: list.upcoming.map((c) => c.id) })
  };
}

/** @param {FormData} form */
const idOf = (form) => {
  const id = String(form.get('id') ?? '');
  return /^[0-9a-f-]{36}$/i.test(id) ? id : null;
};

/** @type {import('./$types').Actions} */
export const actions = {
  create: async ({ request, locals, url }) => {
    const parsed = parseConsultationForm(await request.formData());
    if (!parsed.ok) return fail(400, { action: 'create', values: parsed.values, fields: parsed.fields });
    const c = parsed.consultation;
    try {
      const made = await createConsultation(locals.supabase, c);
      const message = roomMessage({ whatsapp: c.whatsapp, startsAt: c.startsAt, slug: made.slug, code: made.code, origin: url.origin, lang: locals.lang });
      return { action: 'create', dialog: { variant: 'created', client: c.name, startsAt: c.startsAt.toISOString(), minutes: c.minutes, topic: c.topic, message: { ...message, code: made.code } } };
    } catch (e) {
      const f = dbFail(e);
      return fail(f.status, { action: 'create', values: parsed.values, ...f.data });
    }
  },

  resend: async ({ request, locals, url }) => {
    const id = idOf(await request.formData());
    if (!id) return fail(400, { action: 'list', error: 'NOT_FOUND' });
    try {
      const item = await getConsultation(locals.supabase, id);
      if (!item) return fail(404, { action: 'list', error: 'NOT_FOUND' });
      const code = String(await resetRoomCode(locals.supabase, id));
      const message = roomMessage({ whatsapp: item.client.whatsapp, startsAt: item.startsAt, slug: item.slug, code, origin: url.origin, lang: locals.lang });
      return { action: 'list', dialog: { variant: 'newCode', client: item.client.name, startsAt: item.startsAt, minutes: item.minutes, topic: item.topic, message: { ...message, code } } };
    } catch (e) {
      const f = dbFail(e);
      return fail(f.status, { action: 'list', ...f.data });
    }
  },

  account: async ({ request, locals, url }) => {
    const id = idOf(await request.formData());
    if (!id) return fail(400, { action: 'list', error: 'NOT_FOUND' });
    try {
      const item = await getConsultation(locals.supabase, id);
      if (!item) return fail(404, { action: 'list', error: 'NOT_FOUND' });
      const message = accountMessage({ name: item.client.name, whatsapp: item.client.whatsapp, origin: url.origin, lang: locals.lang });
      return { action: 'list', dialog: { variant: 'account', client: item.client.name, startsAt: item.startsAt, minutes: item.minutes, topic: item.topic, message } };
    } catch (e) {
      const f = dbFail(e);
      return fail(f.status, { action: 'list', ...f.data });
    }
  },
  // «Перенести» (owner's request): the new time is checked again by the database (SLOT_TAKEN);
  // a new code goes to the client with the same link.
  move: async ({ request, locals, url }) => {
    const form = await request.formData();
    const id = idOf(form);
    const startsAt = new Date(String(form.get('startsAt') ?? ''));
    if (!id || Number.isNaN(startsAt.getTime()) || startsAt.getTime() <= Date.now()) return fail(400, { action: 'list', error: 'BAD_INPUT' });
    try {
      const item = await getConsultation(locals.supabase, id);
      if (!item) return fail(404, { action: 'list', error: 'NOT_FOUND' });
      const code = await moveConsultation(locals.supabase, id, startsAt);
      const message = roomMessage({ whatsapp: item.client.whatsapp, startsAt, slug: item.slug, code, origin: url.origin, lang: locals.lang, key: 'consultations.message.moved' });
      return { action: 'list', dialog: { variant: 'moved', client: item.client.name, startsAt: startsAt.toISOString(), minutes: item.minutes, topic: item.topic, message: { ...message, code } } };
    } catch (e) {
      const f = dbFail(e);
      return fail(f.status, { action: 'list', ...f.data });
    }
  },

  // «Отменить» with a reason; the client sees it on the room link. A video room, if one was made, is closed.
  cancel: async ({ request, locals, url }) => {
    const form = await request.formData();
    const id = idOf(form);
    if (!id) return fail(400, { action: 'list', error: 'NOT_FOUND' });
    const reason = String(form.get('reason') ?? '').trim().slice(0, CANCEL_REASON_MAX);
    try {
      const item = await getConsultation(locals.supabase, id);
      if (!item) return fail(404, { action: 'list', error: 'NOT_FOUND' });
      await cancelConsultation(locals.supabase, id, reason);
      await endCalls(id);
      const message = cancelMessage({ whatsapp: item.client.whatsapp, startsAt: item.startsAt, reason, origin: url.origin, lang: locals.lang });
      return { action: 'list', dialog: { variant: 'cancelled', client: item.client.name, startsAt: item.startsAt, minutes: item.minutes, topic: item.topic, message } };
    } catch (e) {
      const f = dbFail(e);
      return fail(f.status, { action: 'list', ...f.data });
    }
  }
};
