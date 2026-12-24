// What intake-helper sends to AI (only the story, without phones and e-mails) and what the page gets back.
import business from '#config/business.js';
import { redact } from '#lib/server/ai/redact.js';

export const STORY_MAX = business.storyMaxLength;

/** @param {unknown} input {story} */
export function buildRequest(input) {
  const story = typeof input === 'object' && input ? String(/** @type {any} */ (input).story ?? '').trim() : '';
  if (!story || story.length > STORY_MAX) return null;
  return { userData: redact(story) };
}

/** @param {import('zod').infer<typeof import('./schema.js').responseSchema>} answer */
export function handleResponse(answer) {
  return { shortVersion: answer.shortVersion.trim(), questions: answer.questions, topic: answer.topic.trim() };
}
