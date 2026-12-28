// request-triage: only the request text goes to AI, only the lawyer after the code gets it, and the AI order is a hint.
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('#lib/server/ai/settings.js', () => ({
  featureSettings: vi.fn(async () => ({ enabled: true, tier: 'fast', promptVersion: 1, budgetUsd: 5 })),
  monthSpend: vi.fn(async () => 0),
  enabledFeatureIds: vi.fn(async () => [])
}));

const { callAi } = await import('#lib/server/ai/gateway.js');
const { setProvider } = await import('#lib/server/ai/providers/index.js');
const { buildRequest, handleResponse, aiOrder } = await import('#lib/ai-features/request-triage/server.js');

const answer = { urgent: true, topic: 'Трудовой спор', points: ['Уволили устно'], clarify: ['Сумма долга'] };
afterEach(() => setProvider(null));

describe('request-triage', () => {
  it('sends the request text without the name, phone or e-mail', () => {
    const req = buildRequest({ name: 'Айгуль', problem: 'Уволили. Звоните +996 555 123 456', story: 'Пишите a@b.kg', answers: [{ q: 'Когда?', a: 'В ноябре' }] });
    expect(req.userData).not.toContain('Айгуль');
    expect(req.userData).not.toContain('555');
    expect(req.userData).not.toContain('a@b.kg');
    expect(req.userData).toContain('В ноябре');
    expect(buildRequest({ name: 'x' })).toBeNull();
  });
  it('works only for the lawyer after the code', async () => {
    setProvider({ complete: async () => ({ json: answer, inputTokens: 1, outputTokens: 1 }) });
    const input = { problem: 'Уволили' };
    expect((await callAi('request-triage', input, { lawyer: { aal: 'aal1' }, consent: true })).ok).toBe(false);
    expect((await callAi('request-triage', input, { ip: 'x', consent: true })).ok).toBe(false);
    expect(await callAi('request-triage', input, { lawyer: { aal: 'aal2' }, consent: true }))
      .toEqual({ ok: true, data: handleResponse(answer) });
  });
  it('does not send a request without the client consent', async () => {
    setProvider({ complete: async () => ({ json: answer, inputTokens: 1, outputTokens: 1 }) });
    expect((await callAi('request-triage', { problem: 'x' }, { lawyer: { aal: 'aal2' }, consent: false })).ok).toBe(false);
  });
  it('puts urgent requests first, then by consultation time', () => {
    const list = [
      { id: 'a', urgency: 'normal', startsAt: '2026-12-11T09:00:00Z' },
      { id: 'b', urgency: null, startsAt: '2026-12-10T09:00:00Z' },
      { id: 'c', urgency: 'high', startsAt: '2026-12-15T09:00:00Z' }
    ];
    expect(aiOrder(list).map((r) => r.id)).toEqual(['c', 'b', 'a']);
  });
});
