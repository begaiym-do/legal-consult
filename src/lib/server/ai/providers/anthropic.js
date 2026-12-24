// Claude provider (Anthropic SDK). Server only; the key comes from ANTHROPIC_API_KEY.
// Answers are constrained by the feature's zod schema; any other stop (refusal, cut off, schema failure)
// is an error, and the gateway falls back to the path without AI.
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import aiConfig from '#config/ai.js';

/** @param {string} apiKey @returns {import('./index.js').AiProvider} */
export function anthropicProvider(apiKey) {
  const client = new Anthropic({ apiKey, timeout: aiConfig.timeoutMs, maxRetries: 1 });
  return {
    async complete(req) {
      const res = await client.messages.parse({
        model: req.model,
        max_tokens: req.maxTokens,
        system: req.system,
        messages: [{ role: 'user', content: req.userData }],
        output_config: { format: zodOutputFormat(req.schema), effort: aiConfig.effort }
      });
      if (res.stop_reason !== 'end_turn' || !res.parsed_output) {
        throw Object.assign(new Error('NO_ANSWER'), { code: String(res.stop_reason ?? 'EMPTY').toUpperCase() });
      }
      return { json: res.parsed_output, inputTokens: res.usage.input_tokens, outputTokens: res.usage.output_tokens };
    }
  };
}
