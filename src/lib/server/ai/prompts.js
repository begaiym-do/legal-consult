// Prompt files of AI features: ai-features/<id>/prompts/v<N>.ru.md (rule 15). A changed prompt is a new file.
const files = import.meta.glob('/src/lib/ai-features/*/prompts/v*.ru.md', { query: '?raw', import: 'default', eager: true });

/**
 * @param {string} featureId
 * @param {number} version
 * @returns {string | null}
 */
export function getPrompt(featureId, version) {
  const text = files[`/src/lib/ai-features/${featureId}/prompts/v${version}.ru.md`];
  return typeof text === 'string' ? text : null;
}
