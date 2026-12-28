// AI core (spec 4.7): every check must pass, the answer must match the schema, otherwise AI_OFF.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const settings = { enabled: true, tier: 'fast', promptVersion: 1, budgetUsd: 5 };
vi.mock('#lib/server/ai/settings.js', () => ({
  featureSettings: vi.fn(async () => settings),
  monthSpend: vi.fn(async () => 0),
  enabledFeatureIds: vi.fn(async () => [])
}));

const { callAi, AI_OFF } = await import('#lib/server/ai/gateway.js');
const { setProvider } = await import('#lib/server/ai/providers/index.js');
const { monthSpend } = await import('#lib/server/ai/settings.js');
const { redact } = await import('#lib/server/ai/redact.js');

const good = { shortVersion: 'Уволили без расчёта.', questions: [{ text: 'Когда?', options: [] }], topic: 'Трудовой спор' };
let seen;
const fake = (json) => ({ complete: vi.fn(async (req) => { seen = req; return { json, inputTokens: 10, outputTokens: 5 }; }) });
const who = (n) => ({ ip: `ip-${n}-${Math.random()}`, item: `b-${Math.random()}`, consent: true });

beforeEach(() => { Object.assign(settings, { enabled: true, budgetUsd: 5 }); seen = null; });
afterEach(() => setProvider(null));

describe('AI gateway', () => {
  it('answers when every check passes; the user text goes as data, without the phone', async () => {
    setProvider(fake(good));
    const r = await callAi('intake-helper', { story: 'Меня уволили. Мой номер +996 555 123 456' }, who(1));
    expect(r).toEqual({ ok: true, data: good });
    expect(seen.userData).toContain('<user_data>');
    expect(seen.userData).not.toContain('555');
    expect(seen.system).toContain('данные пользователя');
    expect(seen.model).toBe('claude-haiku-5-5');
  });
  it('is off when the switch is off, without consent, over budget or without a provider', async () => {
    setProvider(fake(good));
    settings.enabled = false;
    expect(await callAi('intake-helper', { story: 'x' }, who(2))).toEqual(AI_OFF);
    settings.enabled = true;
    expect(await callAi('intake-helper', { story: 'x' }, { ...who(3), consent: false })).toEqual(AI_OFF);
    settings.budgetUsd = 0;
    expect(await callAi('intake-helper', { story: 'x' }, who(4))).toEqual(AI_OFF);
    settings.budgetUsd = 5;
    vi.mocked(monthSpend).mockResolvedValueOnce(5);
    expect(await callAi('intake-helper', { story: 'x' }, who(5))).toEqual(AI_OFF);
    setProvider(null);
    expect(await callAi('intake-helper', { story: 'x' }, who(6))).toEqual(AI_OFF);
  });
  it('treats an answer outside the schema and a provider failure as no answer', async () => {
    setProvider(fake({ shortVersion: 'x'.repeat(301), questions: [], topic: 't' }));
    expect(await callAi('intake-helper', { story: 'x' }, who(7))).toEqual(AI_OFF);
    setProvider({ complete: async () => { throw new Error('down'); } });
    expect(await callAi('intake-helper', { story: 'x' }, who(8))).toEqual(AI_OFF);
  });
  it('refuses a client feature without a person, a lawyer feature without AAL2, an unknown feature', async () => {
    setProvider(fake(good));
    expect(await callAi('intake-helper', { story: 'x' }, { consent: true })).toEqual(AI_OFF);
    expect(await callAi('no-such', {}, who(9))).toEqual(AI_OFF);
    expect(await callAi('_template', { text: 'x' }, who(10))).toEqual(AI_OFF);
  });
  it('stops after the per-booking limit', async () => {
    setProvider(fake(good));
    const w = who(11);
    const results = [];
    for (let i = 0; i < 6; i += 1) results.push((await callAi('intake-helper', { story: 'x' }, { ...w, ip: `ip-${i}-${Math.random()}` })).ok);
    expect(results.filter(Boolean).length).toBe(5);
  });
});

describe('redact', () => {
  it('hides phones, e-mails and long digit runs', () => {
    const out = redact('звоните +996 (555) 12-34-56, пишите a.b@mail.kg, карта 4111111111111111, код 583214');
    expect(out).toBe('звоните [номер], пишите [почта], карта [номер], код [цифры]');
    expect(redact('2 года, 15 000 сом')).toBe('2 года, 15 000 сом');
  });
});
