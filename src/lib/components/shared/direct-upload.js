// Browser side of a direct upload (server/files/direct-upload.js): ask the page for a one-time link,
// send the file straight to the private storage, return the sealed note for the form.
// A failure throws an Error whose message is the reason code: empty, tooBig, type, tooOften, tooMany, sent,
// unavailable or upload.
import { deserialize } from '$app/forms';

/** @param {File} file @param {string} action e.g. '?/prepare' */
export async function uploadDirect(file, action) {
  const body = new FormData();
  body.set('size', String(file.size));
  body.set('type', file.type);
  let r;
  try {
    const res = await fetch(action, { method: 'POST', body, headers: { 'x-sveltekit-action': 'true' } });
    r = deserialize(await res.text());
  } catch {
    throw new Error('unavailable');
  }
  if (r.type !== 'success' || !r.data?.uploadUrl) throw new Error(String((r.type === 'failure' && r.data?.fileError) || 'unavailable'));
  const put = await fetch(String(r.data.uploadUrl), { method: 'PUT', body: file, headers: { 'content-type': file.type, 'x-upsert': 'false' } })
    .catch(() => null);
  if (!put?.ok) throw new Error('upload');
  return String(r.data.upload);
}
