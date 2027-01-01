// The server parts of AI features (ai-features/<id>/server.js + schema.js), found by folder name.
// Only the gateway uses this file; pages never call a feature directly.
const servers = import.meta.glob('/src/lib/ai-features/*/server.js', { eager: true });
const schemas = import.meta.glob('/src/lib/ai-features/*/schema.js', { eager: true });

/**
 * @param {string} id
 * @returns {{ buildRequest: (input: unknown) => { userData: string } | null,
 *   handleResponse: (answer: any, input: unknown, found?: { sources?: string[] }) => unknown, responseSchema: import('zod').ZodType } | null}
 */
export function featureServer(id) {
  if (id.startsWith('_')) return null;
  const server = /** @type {any} */ (servers[`/src/lib/ai-features/${id}/server.js`]);
  const schema = /** @type {any} */ (schemas[`/src/lib/ai-features/${id}/schema.js`]);
  if (!server?.buildRequest || !server?.handleResponse || !schema?.responseSchema) return null;
  return { buildRequest: server.buildRequest, handleResponse: server.handleResponse, responseSchema: schema.responseSchema };
}
