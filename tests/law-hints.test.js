// Stage 8c: law-hints searches only cbd.minjust.gov.kg; a card is shown only with a link the search returned.
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('#lib/server/ai/settings.js', () => ({
  featureSettings: vi.fn(async () => ({ enabled: true, tier: 'fast', promptVersion: 1, budgetUsd: 5 })),
  monthSpend: vi.fn(async () => 0),
  enabledFeatureIds: vi.fn(async () => [])
}));
vi.mock('#lib/server/ai/usage-log.js', async (orig) => ({ ...(await orig()), logUsage: vi.fn(async () => {}) }));

// A fake Claude: the first answer pauses the search, the second gives the JSON.
const parse = vi.fn();
vi.mock('@anthropic-ai/sdk', () => ({ default: class { messages = { parse }; } }));
vi.mock('@anthropic-ai/sdk/helpers/zod', () => ({ zodOutputFormat: () => ({ type: 'json_schema' }) }));

const { callAi } = await import('#lib/server/ai/gateway.js');
const { setProvider } = await import('#lib/server/ai/providers/index.js');
const { anthropicProvider, searchSources } = await import('#lib/server/ai/providers/anthropic.js');
const { costUsd } = await import('#lib/server/ai/usage-log.js');
const { buildRequest, handleResponse } = await import('#lib/ai-features/law-hints/server.js');
const passport = (await import('#lib/ai-features/law-hints/feature.js')).default;

afterEach(() => setProvider(null));
const ACT = 'https://cbd.minjust.gov.kg/1505';
const card = (url, title = 'Трудовой кодекс КР') => ({ title, about: 'Сроки выплаты', url });

describe('law-hints', () => {
  it('is off by default and searches only the Ministry of Justice site', () => {
    expect(passport.defaultEnabled).toBe(false);
    expect(passport.webSearch).toBe('minjust');
    expect(passport.audience).toBe('lawyer');
  });

  it('sends only the search words, without phones or e-mails', () => {
    expect(buildRequest({ query: '  ' })).toBeNull();
    const req = buildRequest({ query: 'увольнение, клиент +996 555 123 456 a@b.kg' });
    expect(req?.userData).not.toContain('555');
    expect(req?.userData).not.toContain('a@b.kg');
  });

  it('keeps a card only with a link on the site that the search returned', () => {
    const out = handleResponse({
      cards: [card(ACT), card('https://example.com/law'), card('https://cbd.minjust.gov.kg/999999'), card(`${ACT}#art85`, 'дубль')],
      keywords: [' сроки выплаты ']
    }, {}, { sources: [ACT, 'https://example.com/law'] });
    expect(out).toEqual({ cards: [{ title: 'Трудовой кодекс КР', about: 'Сроки выплаты', url: ACT }], keywords: ['сроки выплаты'] });
  });

  it('goes through the gateway for the lawyer after the code, with the search limited to the site', async () => {
    const complete = vi.fn(async () => ({ json: { cards: [card(ACT)], keywords: [] }, inputTokens: 1, outputTokens: 1, searches: 1, sources: [ACT] }));
    setProvider({ complete });
    expect((await callAi('law-hints', { query: 'увольнение' }, { lawyer: { aal: 'aal1' } })).ok).toBe(false);
    const res = await callAi('law-hints', { query: 'увольнение' }, { lawyer: { aal: 'aal2' } });
    expect(res).toEqual({ ok: true, data: { cards: [card(ACT)], keywords: [] } });
    expect(complete.mock.calls[0][0].webSearch).toEqual({ domains: ['cbd.minjust.gov.kg'], maxUses: passport.limits.searches });
  });

  it('other features never get the web search', async () => {
    const complete = vi.fn(async () => ({ json: { translation: 'x' }, inputTokens: 1, outputTokens: 1 }));
    setProvider({ complete });
    await callAi('live-captions', { text: 'Хорошо' }, { lawyer: { aal: 'aal2' }, consent: true });
    expect(complete.mock.calls[0][0].webSearch).toBeUndefined();
  });

  it('counts the searches in the cost', () => {
    expect(costUsd('unknown-model', 0, 0, 3)).toBeCloseTo(0.03);
  });
});

describe('Claude with web search', () => {
  it('reads the addresses from the search results', () => {
    expect(searchSources([
      { type: 'text', text: 'x' },
      { type: 'web_search_tool_result', content: [{ type: 'web_search_result', url: ACT, title: 't' }] },
      { type: 'web_search_tool_result', content: { type: 'web_search_tool_result_error', error_code: 'unavailable' } }
    ])).toEqual([ACT]);
  });

  it('goes on after a paused search and limits it to the site', async () => {
    const usage = (n) => ({ input_tokens: 10, output_tokens: 5, server_tool_use: { web_search_requests: n } });
    parse.mockReset()
      .mockResolvedValueOnce({ stop_reason: 'pause_turn', usage: usage(1), parsed_output: null,
        content: [{ type: 'web_search_tool_result', content: [{ type: 'web_search_result', url: ACT }] }, { type: 'text', text: '', parsed_output: null }] })
      .mockResolvedValueOnce({ stop_reason: 'end_turn', usage: usage(1), parsed_output: { cards: [], keywords: [] }, content: [] });
    const answer = await anthropicProvider('key').complete({
      model: 'm', system: 's', userData: 'u', schema: /** @type {any} */ ({}), maxTokens: 100,
      webSearch: { domains: ['cbd.minjust.gov.kg'], maxUses: 3 }
    });
    expect(answer).toEqual({ json: { cards: [], keywords: [] }, inputTokens: 20, outputTokens: 10, searches: 2, sources: [ACT] });
    const first = parse.mock.calls[0][0];
    expect(first.tools).toEqual([{ type: 'web_search_20250305', name: 'web_search', allowed_domains: ['cbd.minjust.gov.kg'], max_uses: 3 }]);
    const second = parse.mock.calls[1][0];
    expect(second.messages[1].role).toBe('assistant');
    expect(second.messages[1].content[1]).not.toHaveProperty('parsed_output');
  });

  it('without web search sends no tools', async () => {
    parse.mockReset().mockResolvedValueOnce({ stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1 }, parsed_output: { a: 1 }, content: [] });
    await anthropicProvider('key').complete({ model: 'm', system: 's', userData: 'u', schema: /** @type {any} */ ({}), maxTokens: 10 });
    expect(parse.mock.calls[0][0]).not.toHaveProperty('tools');
  });
});
