// Settings → Связь (CabinetSettings). The lawyer reads and saves with their own token (RLS);
// the choices are checked again here (logic/connection-options.js) and by the database.
import { fail } from '@sveltejs/kit';
import { readConnection, saveConnection } from '#lib/server/db/connection-settings.js';
import { DbError } from '#lib/server/db/errors.js';
import { readTranscriptionStart, saveTranscriptionStart } from '#lib/server/db/transcription-settings.js';
import { field } from '#lib/server/security/validate.js';
import { parseConnection } from '#lib/logic/connection-options.js';
import { connectedProviders } from '#lib/server/video/provider.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  return {
    settings: await readConnection(locals.supabase), connected: connectedProviders(),
    transcriptionStart: await readTranscriptionStart(locals.supabase)
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  save: async ({ request, locals }) => {
    const form = await request.formData();
    const parsed = parseConnection({
      main: field(form, 'main', 30), backup: field(form, 'backup', 30), seconds: field(form, 'seconds', 5),
      suggestAudio: form.has('suggestAudio'), offerWhatsapp: form.has('offerWhatsapp')
    }, connectedProviders());
    if (!parsed.ok) return fail(400, { error: parsed.error });
    try {
      await saveConnection(locals.supabase, parsed.settings);
      return { saved: true };
    } catch (e) {
      console.error('save connection failed', e instanceof DbError ? e.code : 'UNAVAILABLE');
      return fail(400, { dbError: e instanceof DbError ? e.code : 'UNAVAILABLE' });
    }
  },

  // «Расшифровка разговора»: the switch off → none; on → how a consultation starts (off · on)
  transcription: async ({ request, locals }) => {
    const form = await request.formData();
    const value = form.has('offer') ? field(form, 'start', 5) : 'none';
    try {
      await saveTranscriptionStart(locals.supabase, value);
      return { transcriptionSaved: true };
    } catch {
      return fail(400, { transcriptionError: 'error.generic' });
    }
  }
};
