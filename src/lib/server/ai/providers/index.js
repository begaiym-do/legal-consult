// Which AI provider the gateway uses. The real one (Claude) is used only when ANTHROPIC_API_KEY is set;
// tests put a fake one in its place. Without a provider every call is AI_OFF.

/**
 * @typedef {{ model: string, system: string, userData: string, schema: import('zod').ZodType, maxTokens: number }} AiRequest
 * @typedef {{ json: unknown, inputTokens: number, outputTokens: number }} AiAnswer
 * @typedef {{ complete: (req: AiRequest) => Promise<AiAnswer> }} AiProvider
 */

/** @type {AiProvider | null} */
let override = null;
import { ANTHROPIC_API_KEY } from '$app/env/private';

let real = /** @type {AiProvider | null | undefined} */ (undefined);

/** The Claude provider, made once, only when the key is set. */
async function loadDefault() {
  if (real !== undefined) return real;
  real = ANTHROPIC_API_KEY ? (await import('./anthropic.js')).anthropicProvider(ANTHROPIC_API_KEY) : null;
  return real;
}

/** Tests only: put a provider in place (null = back to the real one). */
export function setProvider(provider) {
  override = provider;
}

/** @returns {Promise<AiProvider | null>} */
export async function getProvider() {
  return override ?? (await loadDefault());
}
