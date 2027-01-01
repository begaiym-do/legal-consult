// Client's room by the link from WhatsApp (spec 3.2): code → waiting → consultation → «Консультация завершена».
// Each stage comes from the database state; the page asks /room/[id]/state again on every signal.
import { error, fail } from '@sveltejs/kit';
import { enterRoom } from '#lib/server/auth/room-code.js';
import { getLegal } from '#lib/server/content/legal.js';
import { recordConsent } from '#lib/server/db/consents.js';
import { setCaptionLang } from '#lib/server/db/transcripts.js';
import { roomAi } from '#lib/server/room/transcript-ai.js';
import { cancelledRoom, roomPreview } from '#lib/server/db/client-access.js';
import { dbConfigured } from '#lib/server/db/connection.js';
import { DbError } from '#lib/server/db/errors.js';
import { endByClient, markClientWaiting } from '#lib/server/db/room.js';
import { roomForClient } from '#lib/server/room/client-room.js';
import { publicState } from '#lib/server/room/public-state.js';
import { signalRoom } from '#lib/server/room/signal.js';
import { endCalls } from '#lib/server/video/provider.js';
import { endScreenAi, queueSummary } from '#lib/server/summary/prepare.js';
import { ipHash } from '#lib/server/security/client-ip.js';
import { field } from '#lib/server/security/validate.js';

const SLUG = /^[a-z0-9]{6,40}$/;

/** Consent 3 «Субтитры и расшифровка» (4.9): shown only if the lawyer offers transcription at all. */
function transcriptConsentText(room, lang) {
  if (room.transcriptionStart === 'none' || room.transcriptConsent) return null;
  const doc = getLegal('consents/transcript', lang);
  return doc ? { title: doc.title, parts: doc.parts, fallback: doc.fallback } : null;
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ params, locals }) {
  if (!SLUG.test(params.id) || !dbConfigured()) error(404);
  const room = await roomForClient(params.id, locals.client);
  if (room) {
    if (room.status === 'scheduled') {
      await markClientWaiting(room.id);
      room.status = 'waiting';
      await signalRoom(room.slug);
    }
    return {
      entered: true, room: publicState(room, 'client', locals.lang), consent: transcriptConsentText(room, locals.lang),
      ai: await roomAi(room.transcriptionStart !== 'none'),
      // stage 9: the end screen with the summary (the feature is on, or a summary was already sent)
      endAi: await endScreenAi(room, /** @type {{ clientId: string }} */ (locals.client).clientId)
    };
  }
  const consultation = await roomPreview(params.id);
  if (!consultation) {
    const cancelled = await cancelledRoom(params.id);
    if (cancelled) return { entered: false, cancelled };
    error(404);
  }
  return { entered: false, consultation };
}

/** @type {import('./$types').Actions} */
export const actions = {
  default: async (event) => {
    const form = await event.request.formData();
    const result = await enterRoom({
      slug: event.params.id, code: field(form, 'code', 10), ipHash: ipHash(event),
      cookies: event.cookies, current: event.locals.client
    });
    if (!result.ok) return fail(400, { error: result.error, params: result.params ?? {} });
    return { entered: true };
  },
  // The client agrees to subtitles and transcription for this consultation (append-only, with the text version).
  consent: async ({ params, locals }) => {
    const room = await roomForClient(params.id, locals.client);
    if (!room) error(404);
    const doc = getLegal('consents/transcript', 'ru');
    if (!doc || room.transcriptionStart === 'none') return fail(400, { error: 'error.generic' });
    if (!room.transcriptConsent) {
      try {
        await recordConsent(/** @type {{ clientId: string }} */ (locals.client).clientId, 'transcript', doc.version, room.id);
      } catch {
        return fail(400, { error: 'error.generic' });
      }
    }
    await signalRoom(room.slug);
    return { consented: true };
  },

  // «Перевод субтитров»: Без перевода · Кыргызча (the translation itself is the AI's, live-captions)
  captionLang: async ({ params, locals, request }) => {
    const room = await roomForClient(params.id, locals.client);
    if (!room) error(404);
    const lang = field(await request.formData(), 'lang', 5);
    if (!['none', 'ky'].includes(lang)) return fail(400, { error: 'error.generic' });
    try {
      await setCaptionLang(room.id, /** @type {{ clientId: string }} */ (locals.client).clientId, lang);
    } catch {
      return fail(400, { error: 'error.generic' });
    }
    await signalRoom(room.slug);
    return { captionLang: lang };
  },

  end: async ({ params, locals }) => {
    const room = await roomForClient(params.id, locals.client);
    if (!room) error(404);
    try {
      await endByClient(room.id, /** @type {{ clientId: string }} */ (locals.client).clientId);
    } catch (e) {
      // Already ended by the lawyer — the page simply shows the end.
      if (!(e instanceof DbError && e.code === 'NOT_LIVE')) return fail(400, { error: e instanceof DbError ? e.key : 'error.generic' });
    }
    await endCalls(room.id);
    // stage 9: a job for the summary (only if the feature is on)
    await queueSummary(room.id);
    await signalRoom(room.slug);
    return { ended: true };
  }
};
