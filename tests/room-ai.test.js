// Stage 8b: live-notes and live-captions. Off by default, only through the gateway, nothing private sent,
// and with the AI off the transcript stays as it is.
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('#lib/server/ai/settings.js', () => ({
  featureSettings: vi.fn(async () => ({ enabled: true, tier: 'fast', promptVersion: 1, budgetUsd: 5 })),
  monthSpend: vi.fn(async () => 0),
  enabledFeatureIds: vi.fn(async () => [])
}));
vi.mock('#lib/server/ai/usage-log.js', () => ({ logUsage: vi.fn(async () => {}) }));

const { callAi } = await import('#lib/server/ai/gateway.js');
const { setProvider } = await import('#lib/server/ai/providers/index.js');
const notes = await import('#lib/ai-features/live-notes/server.js');
const captions = await import('#lib/ai-features/live-captions/server.js');
const notesPassport = (await import('#lib/ai-features/live-notes/feature.js')).default;
const captionsPassport = (await import('#lib/ai-features/live-captions/feature.js')).default;
const { afterPhrase, roomAi } = await import('#lib/server/room/transcript-ai.js');
const { markedParts, markKinds } = await import('#lib/features/transcript/marks.js');

afterEach(() => setProvider(null));
const lawyer = { aal: 'aal2' };

describe('passports', () => {
  it('are off by default and need the transcript consent', () => {
    for (const p of [notesPassport, captionsPassport]) {
      expect(p.defaultEnabled).toBe(false);
      expect(p.consent).toBe('transcript');
      expect(p.audience).toBe('lawyer');
    }
  });
});

describe('live-notes', () => {
  it('sends one phrase and known facts, without phones or e-mails', () => {
    const req = notes.buildRequest({ text: 'Позвоните +996 555 123 456 или a@b.kg', speaker: 'client', facts: ['Долг ≈ 36 000 сом'] });
    expect(req?.userData).not.toContain('555');
    expect(req?.userData).not.toContain('a@b.kg');
    expect(req?.userData).toContain('Долг ≈ 36 000 сом');
    expect(req?.userData).toContain('Клиент');
    expect(notes.buildRequest({ text: '  ' })).toBeNull();
  });

  it('keeps only marks with words from the phrase', () => {
    const input = { text: 'Сказал не приходить 28 ноября, должны 36 000 сом' };
    const out = notes.handleResponse({
      marks: [{ kind: 'date', text: '28 ноября' }, { kind: 'amount', text: '50 000 сом' }, { kind: 'agreed', text: 'что-то' },
        { kind: 'date', text: '28 ноября' }],
      fact: ' Уволена устно 28.11 '
    }, input);
    expect(out).toEqual({ marks: [{ kind: 'date', text: '28 ноября' }, { kind: 'agreed', text: '' }], fact: 'Уволена устно 28.11' });
  });
});

describe('live-captions', () => {
  it('translates one phrase, nothing else', () => {
    expect(captions.buildRequest({ text: '' })).toBeNull();
    expect(captions.buildRequest({ text: 'Код 123456' })?.userData).not.toContain('123456');
    expect(captions.handleResponse({ translation: ' Жакшы. ' })).toEqual({ translation: 'Жакшы.' });
  });

  it('goes only through the gateway, for the lawyer after the code, with the consent', async () => {
    setProvider({ complete: async () => ({ json: { translation: 'Жакшы' }, inputTokens: 1, outputTokens: 1 }) });
    expect((await callAi('live-captions', { text: 'Хорошо' }, { lawyer, consent: false })).ok).toBe(false);
    expect((await callAi('live-captions', { text: 'Хорошо' }, { lawyer: { aal: 'aal1' }, consent: true })).ok).toBe(false);
    expect(await callAi('live-captions', { text: 'Хорошо' }, { lawyer, consent: true })).toEqual({ ok: true, data: { translation: 'Жакшы' } });
  });

  it('an answer outside the schema is no answer', async () => {
    setProvider({ complete: async () => ({ json: { text: 'x' }, inputTokens: 1, outputTokens: 1 }) });
    expect((await callAi('live-captions', { text: 'Хорошо' }, { lawyer, consent: true })).ok).toBe(false);
  });
});

describe('after a phrase', () => {
  const room = { id: 'c1', transcriptConsent: true };
  const segment = { id: 7, speaker: 'client', text: 'Уволили 28 ноября' };
  const store = (lang = 'none') => ({
    listFacts: vi.fn(async () => [{ id: 1, text: 'Долг ≈ 36 000 сом' }]),
    saveMarks: vi.fn(async () => {}), addFact: vi.fn(async () => {}), saveTranslation: vi.fn(async () => {}),
    captionLang: vi.fn(async () => lang)
  });

  it('keeps marks and a new fact; translates only if the client chose Kyrgyz', async () => {
    const save = store('none');
    const ai = vi.fn(async (id) => (id === 'live-notes'
      ? { ok: true, data: { marks: [{ kind: 'date', text: '28 ноября' }], fact: 'Уволена 28.11' } }
      : { ok: true, data: { translation: 'x' } }));
    expect(await afterPhrase({ room, segment, lawyer, db: {} }, { ai, save: /** @type {any} */ (save) })).toBe(true);
    expect(save.saveMarks).toHaveBeenCalledWith(7, [{ kind: 'date', text: '28 ноября' }]);
    expect(save.addFact).toHaveBeenCalledWith('c1', 7, 'Уволена 28.11', 'date');
    expect(save.saveTranslation).not.toHaveBeenCalled();
    expect(ai).toHaveBeenCalledTimes(1);
  });

  it('translates when Kyrgyz is chosen', async () => {
    const save = store('ky');
    const ai = vi.fn(async (id) => (id === 'live-notes' ? { ok: false, code: 'AI_OFF' } : { ok: true, data: { translation: 'Бошотушту' } }));
    expect(await afterPhrase({ room, segment, lawyer, db: {} }, { ai, save: /** @type {any} */ (save) })).toBe(true);
    expect(save.saveTranslation).toHaveBeenCalledWith(7, 'Бошотушту');
  });

  it('AI off: the phrase stays as it is and nothing breaks', async () => {
    const save = store('ky');
    const ai = vi.fn(async () => ({ ok: false, code: 'AI_OFF' }));
    expect(await afterPhrase({ room, segment, lawyer, db: {} }, { ai, save: /** @type {any} */ (save) })).toBe(false);
    expect(save.saveMarks).not.toHaveBeenCalled();
    expect(save.saveTranslation).not.toHaveBeenCalled();
  });

  it('a fact already kept is not kept twice', async () => {
    const save = store();
    const ai = vi.fn(async () => ({ ok: true, data: { marks: [], fact: 'Долг ≈ 36 000 сом' } }));
    await afterPhrase({ room, segment, lawyer, db: {} }, { ai, save: /** @type {any} */ (save) });
    expect(save.addFact).not.toHaveBeenCalled();
  });

  it('an unreadable switch means the feature is off', async () => {
    expect(await roomAi(true, { read: async () => { throw new Error('x'); } })).toEqual({ notes: false, captions: false, laws: false, slots: [] });
    expect(await roomAi(false, { read: async () => ({ enabled: true }) })).toEqual({ notes: false, captions: false, laws: true, slots: ['lawyer-assistant'] });
  });
});

describe('highlighting', () => {
  it('splits the phrase around the marked words', () => {
    expect(markedParts('не приходить 28 ноября.', [{ kind: 'date', text: '28 ноября' }, { kind: 'agreed', text: '' }]))
      .toEqual([{ text: 'не приходить ', kind: null }, { text: '28 ноября', kind: 'date' }, { text: '.', kind: null }]);
    expect(markedParts('просто текст', [])).toEqual([{ text: 'просто текст', kind: null }]);
    expect(markKinds([{ kind: 'agreed' }, { kind: 'date' }, { kind: 'date' }])).toEqual(['date', 'agreed']);
  });
});
