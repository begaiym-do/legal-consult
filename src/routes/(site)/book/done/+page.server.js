// «Вы записаны» (BookConfirmed): data from the sealed token of the booking. With the AI list (prep-checklist)
// the «booking.confirmed» slot gets its data streamed, so it never blocks the page.
import { fail, redirect } from '@sveltejs/kit';
import { booked, ownBooking } from '#lib/server/booking/done-link.js';
import { enabledFeatureIds } from '#lib/server/ai/settings.js';
import { slotData } from '#lib/server/ai/slot-data.js';
import { tickItem } from '#lib/server/db/prep.js';
import { documentActions } from '#lib/server/files/document-actions.js';
import { ipHash } from '#lib/server/security/client-ip.js';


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
  ...documentActions(async ({ url }) => {
    const data = await ownBooking(url);
    return data ? { consultationId: String(data.consultationId), clientId: String(data.clientId) } : null;
  }),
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
