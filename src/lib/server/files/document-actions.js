// Form actions for the client's documents before a consultation: the one-time upload link, the uploaded file (checked
// by its bytes, photos saved without metadata), removing a file. Used by «Вы записаны» and by «Мои документы» in the
// personal cabinet; each page says whose consultation it is (owner), the rest is the same.
import { fail } from '@sveltejs/kit';
import business from '#config/business.js';
import {
  addDocument, documentUploadLink, listDocuments, readIncomingDocument, removeDocument, removeIncomingDocument
} from '../db/documents.js';
import { hitRateLimit } from '../security/rate-limit.js';
import { checkDocumentInfo, readDirectUpload, sealDocumentUpload } from './upload-form.js';

/**
 * @param {(event: import('@sveltejs/kit').RequestEvent) => Promise<{ consultationId: string, clientId: string } | null>} owner
 *   the consultation the person may add files to, or null
 */
export function documentActions(owner) {
  return {
    // The browser asks for a one-time link and uploads the file itself (a site function takes at most 4.5 MB).
    prepareDoc: async (/** @type {import('@sveltejs/kit').RequestEvent} */ event) => {
      const who = await owner(event);
      if (!who) return fail(403, { fileError: 'unavailable' });
      const form = await event.request.formData();
      const bad = checkDocumentInfo(form.get('size'), form.get('type'));
      if (bad) return fail(400, { fileError: bad });
      try {
        if ((await listDocuments(who.consultationId)).length >= business.documentsMaxFiles) return fail(400, { fileError: 'tooMany' });
        const limit = await hitRateLimit('uploadsPerClient', who.clientId);
        if (!limit.allowed) return fail(429, { fileError: 'tooOften' });
        const link = await documentUploadLink(who.consultationId);
        return { upload: sealDocumentUpload(who.consultationId, link.name), uploadUrl: link.url };
      } catch {
        return fail(503, { fileError: 'unavailable' });
      }
    },
    // Then the server checks the uploaded file by its bytes and keeps a clean copy; the raw one is removed.
    upload: async (/** @type {import('@sveltejs/kit').RequestEvent} */ event) => {
      const who = await owner(event);
      if (!who) return fail(403, { docError: 'docs.error.unavailable' });
      const id = who.consultationId;
      const file = await readDirectUpload(await event.request.formData(), id, (name) => readIncomingDocument(id, name));
      const cleanup = () => (file.name ? removeIncomingDocument(id, file.name).catch(() => {}) : undefined);
      if (!file.ok) {
        await cleanup();
        return fail(400, { docError: file.error });
      }
      try {
        await addDocument({ consultationId: id, clientId: who.clientId, bytes: file.bytes, type: file.type, fileName: file.fileName });
        return { documents: await listDocuments(id) };
      } catch (e) {
        return fail(400, { docError: e?.code === 'TOO_MANY_FILES' ? 'docs.error.tooMany' : 'docs.error.unavailable' });
      } finally {
        await cleanup();
      }
    },
    removeDoc: async (/** @type {import('@sveltejs/kit').RequestEvent} */ event) => {
      const who = await owner(event);
      if (!who) return fail(403, { docError: 'docs.error.unavailable' });
      try {
        await removeDocument(who.consultationId, String((await event.request.formData()).get('id')));
        return { documents: await listDocuments(who.consultationId) };
      } catch {
        return fail(400, { docError: 'docs.error.unavailable' });
      }
    }
  };
}
