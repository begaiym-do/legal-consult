// Files go from the browser straight to the private storage by a one-time link: a site function takes at
// most 4.5 MB per request (Vercel), photos are often bigger. The server gives the link, the browser uploads,
// then the server reads the file back, checks its bytes, keeps a clean copy and removes the raw one.
import { randomUUID } from 'node:crypto';
import { openToken, sealToken } from '../auth/tokens.js';
import { serverDb } from '../db/connection.js';
import { DbError } from '../db/errors.js';
import { cleanFile } from './clean.js';
import { sniffType } from './sniff.js';

export const FILE_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
// The storage keeps a one-time upload link for two hours
const UPLOAD_SECONDS = 2 * 3600;

/** A raw upload waits here until the server has checked it. */
export const incomingPath = (folder, name) => `${folder}/incoming-${name}`;

/** Before the link: the file the browser is about to send must fit. @returns {'empty' | 'tooBig' | 'type' | null} */
export function checkFileInfo(size, type, maxMb) {
  if (!(Number(size) > 0)) return 'empty';
  if (Number(size) > maxMb * 1024 * 1024) return 'tooBig';
  if (!FILE_TYPES.includes(String(type))) return 'type';
  return null;
}

/** A sealed note «this upload belongs to this owner», so the browser cannot point at another file. */
export const sealUpload = (purpose, owner, name) => sealToken(purpose, { p: owner, n: name }, UPLOAD_SECONDS);

/** @returns {string | null} the upload name, when the note is genuine and for this owner */
export function openUpload(purpose, token, owner) {
  const data = openToken(purpose, token);
  return data && data.p === owner && typeof data.n === 'string' ? data.n : null;
}

/** A one-time link for the browser; valid for two hours (Supabase). */
export async function uploadLink(bucket, folder) {
  const name = randomUUID();
  const { data, error } = await serverDb().storage.from(bucket).createSignedUploadUrl(incomingPath(folder, name));
  if (error || !data) throw new DbError('UNAVAILABLE');
  return { name, url: data.signedUrl };
}

export async function readIncoming(bucket, folder, name) {
  const { data, error } = await serverDb().storage.from(bucket).download(incomingPath(folder, name));
  if (error || !data) return null;
  return new Uint8Array(await data.arrayBuffer());
}

export async function removeIncoming(bucket, folder, name) {
  await serverDb().storage.from(bucket).remove([incomingPath(folder, name)]);
}

/**
 * The uploaded bytes: size, real type, photos saved again without metadata.
 * @param {Uint8Array | null} raw
 * @returns {Promise<{ ok: true, bytes: Buffer, type: 'image/jpeg' | 'image/png' | 'application/pdf' } | { ok: false, error: 'empty' | 'tooBig' | 'type' | 'broken' }>}
 */
export async function checkIncoming(raw, maxMb) {
  if (!raw?.length) return { ok: false, error: 'empty' };
  if (raw.length > maxMb * 1024 * 1024) return { ok: false, error: 'tooBig' };
  const type = sniffType(raw);
  if (!type) return { ok: false, error: 'type' };
  try {
    return { ok: true, bytes: await cleanFile(raw, type), type };
  } catch {
    return { ok: false, error: 'broken' };
  }
}
