// Stage 12: the lawyer's assistant — only the lawyer, no client names or phones to AI, links only to known ids,
// it only reads, and with the feature off the cabinet and the room are as before.
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('#lib/server/ai/settings.js', () => ({
  featureSettings: vi.fn(async () => ({ enabled: true, tier: 'careful', promptVersion: 1, budgetUsd: 5 })),
  monthSpend: vi.fn(async () => 0),
  enabledFeatureIds: vi.fn(async () => [])
}));
vi.mock('#lib/server/ai/usage-log.js', async (orig) => ({ ...(await orig()), logUsage: vi.fn(async () => {}) }));

const { aliasMap, hideNames, showNames } = await import('#lib/logic/aliases.js');
const passport = (await import('#lib/ai-features/lawyer-assistant/feature.js')).default;
const server = await import('#lib/ai-features/lawyer-assistant/server.js');
const { describeCabinet, describeRoom, cabinetData } = await import('#lib/server/assistant/context.js');
const { ask, refLinks } = await import('#lib/server/assistant/ask.js');
const { gists } = await import('#lib/server/assistant/gist.js');
const { callAi } = await import('#lib/server/ai/gateway.js');
const { setProvider } = await import('#lib/server/ai/providers/index.js');
const { slotComponent } = await import('#lib/ai-features/registry.js');
const { roomAi } = await import('#lib/server/room/transcript-ai.js');
const { POST } = await import('../src/routes/api/cabinet/assistant/+server.js');

afterEach(() => setProvider(null));

const A = { id: 'c-a', name: 'Айгуль С.', whatsapp: '+996700123456' };
const T = { id: 'c-t', name: 'Тимур А.', whatsapp: '+996555210778' };
const cabinet = {
  consultations: [
    { id: 'k1', client_id: A.id, starts_at: '2027-01-02T09:00:00Z', duration_minutes: 60, topic: 'Трудовой спор', status: 'scheduled', problem: 'Уволили устно, звоните +996 700 123 456', booked_by: 'client', clients: A },
    { id: 'k2', client_id: T.id, starts_at: '2026-12-02T09:00:00Z', duration_minutes: 30, topic: 'Раздел имущества', status: 'ended', problem: 'Тимур делит квартиру', booked_by: 'client', clients: T }
  ],
  payments: [{ id: 'p1', amount: 3500, status: 'unpaid', client_id: T.id, consultation_id: 'k2', payment_code: '583214', clients: T, consultation: { starts_at: '2026-12-02T09:00:00Z' } }],
  intake: [],
  consented: ['k1'],
  documents: [{ id: 'd1', consultation_id: 'k2', file_name: 'dogovor_Timur.pdf' }]
};

describe('names stay on the site', () => {
  it('«Клиент N» goes out, the name comes back', () => {
    const map = aliasMap([T, A]);
    expect(hideNames('Найди документ Тимура, напиши Тимуру', map)).toBe('Найди документ Клиент 2, напиши Клиент 2');
    expect(showNames('Клиенту 1 напомнить', map)).toBe('Айгуль С. напомнить');
  });

  it('the cabinet text has no names, phones or payment codes, and the request only with consent', () => {
    const d = describeCabinet(cabinet);
    const sent = server.buildRequest({ mode: 'cabinet', data: d.text, question: 'кто завтра?' })?.userData ?? '';
    for (const bad of ['Айгуль', 'Тимур', '700', '583214', '555']) expect(sent).not.toContain(bad);
    expect(d.text).toContain('[C1]');
    expect(d.text).toContain('D1');
    expect(d.text).toContain('заявка: Уволили устно');
    expect(d.text).not.toContain('делит квартиру');
    expect(d.text).toContain('3 500');
  });

  it('the room text: the request only with consent, the conversation without names', () => {
    const base = { consultation: cabinet.consultations[0], intake: { full_story: 'Айгуль уволили 28 ноября' }, documents: [], laws: [], segments: [{ speaker: 'client', text: 'Я Айгуль, меня уволили' }] };
    expect(describeRoom({ ...base, consents: [] }).text).not.toContain('уволили 28 ноября');
    const d = describeRoom({ ...base, consents: ['ai_text'] });
    expect(d.text).toContain('Клиент 1 уволили 28 ноября');
    expect(d.text).not.toContain('Айгуль');
  });
});

describe('the AI part', () => {
  it('is off by default and for the lawyer only', () => {
    expect(passport.defaultEnabled).toBe(false);
    expect(passport.audience).toBe('lawyer');
  });

  it('takes phones out of the question and needs data', () => {
    expect(server.buildRequest({ mode: 'cabinet', data: '', question: 'x' })).toBeNull();
    expect(server.buildRequest({ mode: 'cabinet', data: 'd', question: '' })).toBeNull();
    expect(server.buildRequest({ mode: 'gist', data: 'd' })).not.toBeNull();
    expect(server.buildRequest({ mode: 'cabinet', data: 'd', question: 'позвони +996 555 123 456' })?.userData).not.toContain('555');
  });

  it('keeps links only to ids it was given, a clause only in the room', () => {
    const input = { mode: 'cabinet', ids: { consultations: ['C1'], documents: ['D1'] } };
    const out = /** @type {any} */ (server.handleResponse({
      text: 'ok', draft: { kind: 'clause', text: 'x', client: null },
      refs: [{ kind: 'document', id: 'D9' }, { kind: 'document', id: 'D1' }, { kind: 'law', id: null }, { kind: 'payments', id: null }]
    }, input));
    expect(out.refs).toEqual([{ kind: 'document', id: 'D1' }, { kind: 'payments', id: null }]);
    expect(out.draft).toBeNull();
    expect(server.handleResponse({ text: '- раз\n- два\n- три\n- четыре', refs: [], draft: null }, { mode: 'gist' })).toEqual({ points: ['раз', 'два', 'три'] });
  });

  it('an ended consultation gets no room link', () => {
    const known = { C1: { kind: 'consultation', id: 'k1', status: 'scheduled' }, C2: { kind: 'consultation', id: 'k2', status: 'ended' }, D1: { kind: 'document', id: 'd1' } };
    expect(refLinks([{ kind: 'consultation', id: 'C1' }, { kind: 'consultation', id: 'C2' }, { kind: 'document', id: 'D1' }], known))
      .toEqual([{ kind: 'consultation', href: '/cabinet/consultations/k1/room' }, { kind: 'document', href: '/cabinet/documents/d1' }]);
  });
});

describe('asking', () => {
  const lawyer = { aal: 'aal2' };
  const ok = { limit: async () => ({ allowed: true }), cabinet: async () => cabinet };

  it('puts the names back and opens WhatsApp to the right client; no name or phone goes to AI', async () => {
    const ai = vi.fn(async () => ({ ok: true, data: { text: 'Не оплатил Клиент 2', refs: [{ kind: 'payments', id: null }], draft: { kind: 'message', text: 'Здравствуйте, Клиент 2!', client: 'Клиент 2' } } }));
    const r = /** @type {any} */ (await ask({ sb: {}, lawyer, mode: 'cabinet', question: 'Напиши Тимуру', history: [{ q: 'А Айгуль?', a: 'Айгуль С. завтра' }], lang: 'ru' }, { ...ok, ai }));
    expect(r.text).toBe('Не оплатил Тимур А.');
    expect(r.draft.text).toBe('Здравствуйте, Тимур А.!');
    expect(r.draft.whatsapp).toContain('996555210778');
    expect(r.refs).toEqual([{ kind: 'payments', href: '/cabinet/payments' }]);
    const sent = JSON.stringify(ai.mock.calls[0][1]);
    for (const bad of ['Тимур', 'Айгуль', '555210778', '700123456']) expect(sent).not.toContain(bad);
  });

  it('stops at the daily limit, and without a room', async () => {
    expect(await ask({ sb: {}, lawyer, mode: 'cabinet', question: 'x', lang: 'ru' }, { limit: async () => ({ allowed: false }) })).toEqual({ ok: false, code: 'LIMIT' });
    expect(await ask({ sb: {}, lawyer, mode: 'room', consultationId: 'k1', question: 'x', lang: 'ru' }, { ...ok, room: async () => null })).toEqual({ ok: false, code: 'NOT_FOUND' });
  });

  it('only reads: no insert, update, delete or function call on the database', async () => {
    const used = new Set();
    const q = new Proxy({}, { get: (_, k) => { used.add(String(k)); return k === 'then' ? (ok2) => ok2({ data: [], error: null }) : () => q; } });
    const sb = { from: () => q, rpc: () => { used.add('rpc'); return q; } };
    await cabinetData(/** @type {any} */ (sb));
    for (const bad of ['insert', 'update', 'upsert', 'delete', 'rpc']) expect(used.has(bad)).toBe(false);
  });
});

describe('«Суть от ИИ»', () => {
  const sb = (rows, consents) => ({
    from: (t) => {
      const res = t === 'consents' ? consents : rows;
      const q = { select: () => q, in: () => q, eq: () => q, then: (ok) => ok({ data: res, error: null }) };
      return q;
    }
  });

  it('uses stored lines, asks AI only with consent, never with the name', async () => {
    const rows = [
      { id: 'k1', topic: 't', problem: 'Айгуль уволили', clients: A, consultation_intake: null },
      { id: 'k2', topic: 't', problem: 'делит квартиру', clients: T, consultation_intake: null },
      { id: 'k3', topic: 't', problem: 'x', clients: T, consultation_intake: { lawyer_card: { points: ['уже есть'] } } }
    ];
    const ai = vi.fn(async () => ({ ok: true, data: { points: ['Клиент 1 уволили устно'] } }));
    const save = vi.fn(async () => {});
    const out = await gists(/** @type {any} */ (sb(rows, [{ consultation_id: 'k1' }])), { aal: 'aal2' }, ['k1', 'k2', 'k3'], 'ru', { ai, save });
    expect(out).toEqual({ k1: ['Айгуль С. уволили устно'], k3: ['уже есть'] });
    expect(ai).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(ai.mock.calls[0][1])).not.toContain('Айгуль');
    expect(save).toHaveBeenCalledWith('k1', ['Айгуль С. уволили устно'], false, 'Айгуль уволили');
  });
});

describe('only the lawyer; off → as before', () => {
  it('a client or nobody never gets an answer', async () => {
    const complete = vi.fn(async () => ({ json: { text: 'x', refs: [], draft: null }, inputTokens: 1, outputTokens: 1 }));
    setProvider({ complete });
    expect(await callAi('lawyer-assistant', { mode: 'cabinet', data: 'd', question: 'q' }, { client: { id: 'x' }, ip: 'h' })).toEqual({ ok: false, code: 'AI_OFF' });
    expect(await callAi('lawyer-assistant', { mode: 'cabinet', data: 'd', question: 'q' }, { lawyer: { aal: 'aal1' } })).toEqual({ ok: false, code: 'AI_OFF' });
    expect(complete).not.toHaveBeenCalled();
    await expect(POST(/** @type {any} */ ({ request: new Request('http://x', { method: 'POST', body: '{}' }), locals: { lawyer: null, supabase: null } }))).rejects.toMatchObject({ status: 401 });
  });

  it('off: no button, panel, gist or tab', async () => {
    for (const slot of ['cabinet.greeting', 'cabinet.aside', 'cabinet.consultation.card', 'room.lawyer.tabs']) {
      expect(slotComponent(slot, [])).toBeNull();
      expect(slotComponent(slot, ['lawyer-assistant'])).not.toBeNull();
    }
    expect((await roomAi(true, { read: async () => ({ enabled: false }) })).slots).toEqual([]);
  });
});
