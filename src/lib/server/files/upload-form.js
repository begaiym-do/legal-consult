// Documents before the consultation: the check before the one-time upload link, then the uploaded file
// (size, real type by its bytes, photos without metadata) and a safe file name. Error codes are i18n keys.
import business from '#config/business.js';
import { checkFileInfo, checkIncoming, openUpload, sealUpload } from './direct-upload.js';

export const MAX_BYTES = business.documentMaxMb * 1024 * 1024;

/** File name for the lawyer's list: no path, no control characters, short. */
export function safeName(name) {
  const base = String(name ?? '').split(/[\\/]/).pop() ?? '';
  // eslint-disable-next-line no-control-regex
  const clean = base.replace(/[\u0000-\u001f\u007f<>:"|?*]/g, '').trim().slice(-120);
  return clean || 'document';
}

const UPLOAD_PURPOSE = 'document-upload';

/** Before the one-time link: size and type the browser reports. @returns {string | null} a docs.error.* reason */
export const checkDocumentInfo = (size, type) => checkFileInfo(size, type, business.documentMaxMb);

/** The sealed note for one upload into this consultation. */
export const sealDocumentUpload = (consultationId, name) => sealUpload(UPLOAD_PURPOSE, consultationId, name);

/**
 * The document the browser has uploaded: the note must be for this consultation, the bytes are checked again.
 * @param {FormData} form
 * @param {string} consultationId
 * @param {(name: string) => Promise<Uint8Array | null>} read
 * @returns {Promise<{ ok: true, name: string, bytes: Buffer, type: 'image/jpeg' | 'image/png' | 'application/pdf', fileName: string } | { ok: false, error: string, name?: string }>}
 */
export async function readDirectUpload(form, consultationId, read) {
  const name = openUpload(UPLOAD_PURPOSE, String(form.get('upload') ?? ''), consultationId);
  if (!name) return { ok: false, error: 'docs.error.unavailable' };
  const file = await checkIncoming(await read(name).catch(() => null), business.documentMaxMb);
  if (!file.ok) return { ok: false, error: `docs.error.${file.error}`, name };
  return { ok: true, name, bytes: file.bytes, type: file.type, fileName: safeName(form.get('fileName')) };
}
