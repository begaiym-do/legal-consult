// The lawyer's page and the transcript endpoint: switch the state, keep each finished phrase, read what is kept.
// Network failures never stop the consultation: a lost phrase is simply not in the transcript.
import { deserialize } from '$app/forms';

/**
 * Posts ?/transcription with the new state. Returns '' or an i18n error key.
 * @param {'on' | 'paused' | 'off'} state
 */
export async function setState(state) {
  try {
    const body = new FormData();
    body.set('state', state);
    const res = await fetch('?/transcription', { method: 'POST', body, headers: { 'x-sveltekit-action': 'true' } });
    const result = deserialize(await res.text());
    if (result.type === 'success') return '';
    return (result.type === 'failure' && /** @type {any} */ (result.data)?.error) || 'error.generic';
  } catch {
    return 'error.generic';
  }
}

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

/** @param {string} url @returns {Promise<Array<{ id: number, speaker: string, text: string, startedMs: number }>>} */
export async function readTranscript(url) {
  try {
    const res = await fetch(url, { cache: 'no-store', headers: { accept: 'application/json' } });
    return res.ok ? (await res.json()).segments ?? [] : [];
  } catch {
    return [];
  }
}
