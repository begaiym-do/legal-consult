// The room pages and the transcript endpoints: switch the state, keep each finished phrase, read what is kept.
// Network failures never stop the consultation: a lost phrase is simply not in the transcript.
import { deserialize } from '$app/forms';

/**
 * Posts a room action (?/transcription, ?/captionLang) with one field. Returns '' or an i18n error key.
 * @param {string} action @param {string} name @param {string} value
 */
export async function postAction(action, name, value) {
  try {
    const body = new FormData();
    body.set(name, value);
    const res = await fetch(`?/${action}`, { method: 'POST', body, headers: { 'x-sveltekit-action': 'true' } });
    const result = deserialize(await res.text());
    if (result.type === 'success') return '';
    return (result.type === 'failure' && /** @type {any} */ (result.data)?.error) || 'error.generic';
  } catch {
    return 'error.generic';
  }
}

/** @param {'on' | 'paused' | 'off'} state */
export const setState = (state) => postAction('transcription', 'state', state);

/**
 * @param {string} url transcript endpoint
 * @param {{ speaker: 'lawyer' | 'client', text: string }} phrase
 * @returns {Promise<{ id: number, startedMs: number } | null>} null when the phrase was not kept
 */
export async function keepPhrase(url, phrase) {
  try {
    const res = await fetch(url, { method: 'POST', body: JSON.stringify(phrase), headers: { 'content-type': 'application/json' } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

/** @param {string} url @returns {Promise<{ segments: any[], facts: any[] } | null>} null when it could not be read */
export async function readTranscript(url) {
  try {
    const res = await fetch(url, { cache: 'no-store', headers: { accept: 'application/json' } });
    if (!res.ok) return null;
    const body = await res.json();
    return { segments: body.segments ?? [], facts: body.facts ?? [] };
  } catch {
    return null;
  }
}
