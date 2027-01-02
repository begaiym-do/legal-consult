// Claude provider (Anthropic SDK). Server only; the key comes from ANTHROPIC_API_KEY.
// Answers are constrained by the feature's zod schema; any other stop (refusal, cut off, schema failure)
// is an error, and the gateway falls back to the path without AI.
// With webSearch the model may use Claude's web search, limited to the given sites (law-hints: cbd.minjust.gov.kg).
// The basic search tool is used on purpose: the newer one filters results by running code in a container,
// which a one-site search does not need.
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import aiConfig from '#config/ai.js';

/** Addresses in the web search results of one answer. */
export function searchSources(content = []) {
  const urls = [];
  for (const block of content) {
    if (block?.type !== 'web_search_tool_result' || !Array.isArray(block.content)) continue;
    for (const r of block.content) if (r?.type === 'web_search_result' && typeof r.url === 'string') urls.push(r.url);
  }
  return urls;
}

/** @param {string} apiKey @returns {import('./index.js').AiProvider} */
export function anthropicProvider(apiKey) {
  const client = new Anthropic({ apiKey, timeout: aiConfig.timeoutMs, maxRetries: 1 });
  return {
    async complete(req) {
      const tools = req.webSearch
        ? [{ type: /** @type {const} */ ('web_search_20250305'), name: /** @type {const} */ ('web_search'),
          allowed_domains: req.webSearch.domains, max_uses: req.webSearch.maxUses }]
        : undefined;
      /** @type {any[]} */
      const messages = [{ role: 'user', content: req.userData }];
      const total = { input: 0, output: 0, searches: 0 };
      const sources = [];
      for (let turn = 0; ; turn++) {
        const res = await client.messages.parse({
          model: req.model,
          max_tokens: req.maxTokens,
          system: req.system,
          messages,
          ...(tools ? { tools } : {}),
          output_config: { format: zodOutputFormat(req.schema), effort: aiConfig.effort }
        }, req.timeoutMs ? { timeout: req.timeoutMs } : undefined);
        total.input += res.usage.input_tokens;
        total.output += res.usage.output_tokens;
        total.searches += res.usage.server_tool_use?.web_search_requests ?? 0;
        sources.push(...searchSources(res.content));
        // a long search pauses: send the answer back unchanged and the server goes on (a few times at most)
        if (res.stop_reason === 'pause_turn' && tools && turn < aiConfig.maxSearchResumes) {
          // parse() adds parsed_output to text blocks: the API would not take it back
          messages.push({ role: 'assistant', content: res.content.map(({ parsed_output, ...block }) => block) });
          continue;
        }
        if (res.stop_reason !== 'end_turn' || !res.parsed_output) {
          throw Object.assign(new Error('NO_ANSWER'), { code: String(res.stop_reason ?? 'EMPTY').toUpperCase() });
        }
        return { json: res.parsed_output, inputTokens: total.input, outputTokens: total.output, searches: total.searches, sources };
      }
    }
  };
}
