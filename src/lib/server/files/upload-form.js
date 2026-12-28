// Checks one uploaded document: size, real type by its bytes, safe file name. Error codes are i18n keys.
import business from '#config/business.js';
import { cleanFile } from './clean.js';
import { sniffType } from './sniff.js';

export const MAX_BYTES = business.documentMaxMb * 1024 * 1024;

/** File name for the lawyer's list: no path, no control characters, short. */
export function safeName(name) {
  const base = String(name ?? '').split(/[\\/]/).pop() ?? '';
  // eslint-disable-next-line no-control-regex
  const clean = base.replace(/[\u0000-\u001f\u007f<>:"|?*]/g, '').trim().slice(-120);
  return clean || 'document';
}

/**
 * @param {unknown} file FormData value
 * @returns {Promise<{ ok: true, bytes: Buffer, type: 'image/jpeg' | 'image/png' | 'application/pdf', fileName: string } | { ok: false, error: string }>}
 */
export async function readUpload(file) {
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: 'docs.error.empty' };
  if (file.size > MAX_BYTES) return { ok: false, error: 'docs.error.tooBig' };
  const raw = new Uint8Array(await file.arrayBuffer());
  const type = sniffType(raw);
  if (!type) return { ok: false, error: 'docs.error.type' };
  try {
    return { ok: true, bytes: await cleanFile(raw, type), type, fileName: safeName(file.name) };
  } catch {
    return { ok: false, error: 'docs.error.broken' };
  }
}
