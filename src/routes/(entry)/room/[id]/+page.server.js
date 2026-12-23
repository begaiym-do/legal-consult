// Room entry by the link from WhatsApp: the code (RoomCode, spec 3.2). No password is needed.
// The waiting screen and the room itself come in stage 6; for now a client who entered sees that the code worked.
import { error, fail } from '@sveltejs/kit';
import { enterRoom } from '#lib/server/auth/room-code.js';
import { roomOwner, roomPreview } from '#lib/server/db/client-access.js';
import { dbConfigured } from '#lib/server/db/connection.js';
import { ipHash } from '#lib/server/security/client-ip.js';
import { field } from '#lib/server/security/validate.js';

const SLUG = /^[a-z0-9]{6,40}$/;

/** @type {import('./$types').PageServerLoad} */
export async function load({ params, locals }) {
  if (!SLUG.test(params.id) || !dbConfigured()) error(404);
  const consultation = await roomPreview(params.id);
  if (!consultation) error(404);
  const c = locals.client;
  const entered = !!c && (c.kind === 'account' || c.consultationId !== null) && (await belongs(params.id, c));
  return { consultation, entered };
}

/** Is this consultation the signed-in client's? Room sessions are bound to one consultation. */
async function belongs(slug, client) {
  const owner = await roomOwner(slug);
  if (!owner || owner.clientId !== client.clientId) return false;
  return client.kind === 'account' || client.consultationId === owner.consultationId;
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
  }
};
