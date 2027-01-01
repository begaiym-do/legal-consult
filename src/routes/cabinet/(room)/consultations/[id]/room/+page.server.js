// Lawyer's room (spec 3.2, 3.3). The hooks already checked AAL2. Opening the room starts the consultation
// (the page sends ?/start once it is on screen, so a link preview never starts the timer).
// After every change the room gets a Realtime signal, and the client's page asks its server again.
import { error, fail, redirect } from '@sveltejs/kit';
import { DOC_URL } from '#lib/server/cabinet/consultation-form.js';
import { readConnection } from '#lib/server/db/connection-settings.js';
import { DbError } from '#lib/server/db/errors.js';
import * as db from '#lib/server/db/room.js';
import { lawTitle, parseLawUrl } from '#lib/server/room/law-link.js';
import { publicState } from '#lib/server/room/public-state.js';
import { signalRoom } from '#lib/server/room/signal.js';
import { MAX_QUERY } from '#lib/ai-features/law-hints/server.js';
import { callAi } from '#lib/server/ai/gateway.js';
import { roomAi } from '#lib/server/room/transcript-ai.js';
import { switchTranscription } from '#lib/server/room/transcription.js';
import { field } from '#lib/server/security/validate.js';
import { CHANNELS, chooseChannel, providerFor } from '#lib/server/video/choose-provider.js';
import { endCalls } from '#lib/server/video/provider.js';
import { queueSummary } from '#lib/server/summary/prepare.js';

const ID = /^[0-9a-f-]{36}$/;

/** @param {import('@sveltejs/kit').RequestEvent} event */
async function roomOf(event) {
  const sb = event.locals.supabase;
  if (!sb || !ID.test(event.params.id ?? '')) error(404);
  const room = await db.lawyerRoom(sb, /** @type {string} */ (event.params.id));
  if (!room) error(404);
  return { sb, room };
}

/** Runs a change, then signals the room. Database errors become a message on the page. */
async function change(event, run) {
  const { sb, room } = await roomOf(event);
  try {
    await run(sb, room);
  } catch (e) {
    return fail(400, { error: e instanceof DbError ? e.key : 'error.generic' });
  }
  await signalRoom(room.slug);
  return { ok: true };
}

/** @type {import('./$types').PageServerLoad} */
export async function load(event) {
  const { sb, room } = await roomOf(event);
  if (room.status === 'ended') redirect(303, '/cabinet');
  const settings = await readConnection(sb);
  return {
    id: room.id,
    room: publicState(room, 'lawyer', event.locals.lang),
    ai: await roomAi(room.transcriptionStart !== 'none'),
    connection: {
      main: providerFor('video', settings),
      backup: providerFor('video_backup', settings),
      backupChannel: settings.backupChannel,
      offerWhatsapp: settings.offerWhatsapp,
      suggestAudio: settings.suggestAudio,
      suggestAfterSeconds: settings.suggestAudioAfterSeconds
    }
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  start: (event) =>
    change(event, async (sb, room) => {
      if (room.status === 'live') return;
      const settings = await readConnection(sb);
      await db.startRoom(sb, room.id, chooseChannel(room.plannedChannel, settings));
    }),

  switch: async (event) => {
    const form = await event.request.formData();
    const to = field(form, 'to', 20);
    if (!CHANNELS.includes(to)) return fail(400, { error: 'error.generic' });
    return change(event, (sb, room) => db.switchChannel(sb, room.id, to, field(form, 'reason', 200) || 'menu'));
  },

  end: async (event) => {
    let summary = false;
    const result = await change(event, async (sb, room) => {
      await db.endByLawyer(sb, room.id);
      await endCalls(room.id);
      // stage 9: the summary job; with it the lawyer goes straight to «Итоги консультации» (sketch A)
      summary = await queueSummary(room.id);
    });
    if ('ok' in result) redirect(303, summary ? `/cabinet/consultations/${event.params.id}/summary` : '/cabinet');
    return result;
  },

  doc: async (event) => {
    const url = field(await event.request.formData(), 'docUrl', 500).trim();
    if (!DOC_URL.test(url)) return fail(400, { docError: 'consultations.error.doc' });
    return change(event, (sb, room) => db.setDocUrl(sb, room.id, url));
  },

  addLaw: async (event) => {
    const url = parseLawUrl(field(await event.request.formData(), 'url', 600));
    if (!url) return fail(400, { lawError: 'room.law.error.link' });
    const title = await lawTitle(url);
    return change(event, (sb, room) => db.addLaw(sb, room.id, title, url));
  },

  // «Законы КР» (law-hints): where to look on cbd.minjust.gov.kg. Nothing is saved; «В документ» uses addLaw.
  // AI off or no answer: { off: true } and the page shows the search on the Ministry of Justice site.
  lawHints: async (event) => {
    const query = field(await event.request.formData(), 'query', MAX_QUERY).trim();
    if (!query) return fail(400, { error: 'lawSearch.error.empty' });
    const { room } = await roomOf(event);
    const res = await callAi('law-hints', { query }, { lawyer: event.locals.lawyer, consultationId: room.id });
    return res.ok ? { hints: res.data, query } : { hints: null, off: true, query };
  },

  // «Расшифровка»: on · paused · off (the client's consent 3 is checked by the database)
  transcription: async (event) => {
    const state = field(await event.request.formData(), 'state', 10);
    return change(event, (sb, room) => switchTranscription(sb, room, state));
  },

  removeLaw: async (event) => {
    const lawId = Number(field(await event.request.formData(), 'lawId', 20));
    if (!Number.isInteger(lawId) || lawId <= 0) return fail(400, { error: 'error.generic' });
    return change(event, (sb, room) => db.removeLaw(sb, room.id, lawId));
  }
};
