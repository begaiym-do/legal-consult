// «Вы записаны» (BookConfirmed): data from the sealed token of the booking. With the AI list (prep-checklist)
// the «booking.confirmed» slot gets its data streamed, so it never blocks the page.
import { fail, redirect } from '@sveltejs/kit';
import { booked, ownBooking } from '#lib/server/booking/done-link.js';
import { enabledFeatureIds } from '#lib/server/ai/settings.js';
import { slotData } from '#lib/server/ai/slot-data.js';
import { tickItem } from '#lib/server/db/prep.js';
import { addDocument, listDocuments, removeDocument } from '#lib/server/db/documents.js';
import { readUpload } from '#lib/server/files/upload-form.js';
import { ipHash } from '#lib/server/security/client-ip.js';
import { hitRateLimit } from '#lib/server/security/rate-limit.js';


/** @type {import('./$types').PageServerLoad} */
export async function load(event) {
  const { url, locals } = event;
  const data = booked(url);
  if (!data) redirect(303, '/book');
  const ai = data.consultationId ? await enabledFeatureIds() : [];
  return {
    booking: { startsAt: String(data.startsAt), minutes: Number(data.minutes), whatsapp: String(data.whatsapp) },
    token: url.searchParams.get('t'), signedIn: Boolean(locals.client), ai,
    // Streamed: the page shows at once, the list comes when ready.
    confirmedSlot: slotData('booking.confirmed', ai, { consultationId: String(data.consultationId), consent: data.ai === true, ip: ipHash(event) })
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  upload: async ({ url, request }) => {
    const data = await ownBooking(url);
    if (!data) return fail(403, { docError: 'docs.error.unavailable' });
    const limit = await hitRateLimit('uploadsPerClient', String(data.clientId));
    if (!limit.allowed) return fail(429, { docError: 'docs.error.tooOften' });
    const file = await readUpload((await request.formData()).get('file'));
    if (!file.ok) return fail(400, { docError: file.error });
    try {
      await addDocument({ consultationId: String(data.consultationId), clientId: String(data.clientId), ...file });
      return { documents: await listDocuments(String(data.consultationId)) };
    } catch (e) {
      return fail(400, { docError: e?.code === 'TOO_MANY_FILES' ? 'docs.error.tooMany' : 'docs.error.unavailable' });
    }
  },
  removeDoc: async ({ url, request }) => {
    const data = await ownBooking(url);
    if (!data) return fail(403, { docError: 'docs.error.unavailable' });
    try {
      await removeDocument(String(data.consultationId), String((await request.formData()).get('id')));
      return { documents: await listDocuments(String(data.consultationId)) };
    } catch {
      return fail(400, { docError: 'docs.error.unavailable' });
    }
  },
  tick: async ({ url, request }) => {
    const data = await ownBooking(url);
    if (!data) return fail(403, { error: 'LINK_INVALID' });
    const form = await request.formData();
    try {
      await tickItem(String(data.consultationId), Number(form.get('id')), form.get('done') === 'true');
      return { ticked: true };
    } catch {
      return fail(400, { error: 'UNAVAILABLE' });
    }
  }
};
