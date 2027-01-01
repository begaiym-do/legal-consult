// Stage 9: consultation summary — rules, calendar, the AI parts, the job, the client sees only a sent summary,
// and with the feature off the site is as before.
import { afterEach, describe, expect, it, vi } from 'vitest';

// A table-by-table stand-in for the secret-key client: filters by eq() and answers maybeSingle / limit / await.
const tables = {};
function builder(table) {
  const filters = [];
  const rows = () => (tables[table] ?? []).filter((r) => filters.every(([k, v]) => r[k] === v));
  const q = {
    select: () => q, order: () => q, in: () => q,
    eq: (k, v) => { filters.push([k, v]); return q; },
    limit: async () => ({ data: rows(), error: null }),
    maybeSingle: async () => ({ data: rows()[0] ?? null, error: null }),
    then: (ok) => ok({ data: rows(), error: null })
  };
  return q;
}
vi.mock('#lib/server/db/connection.js', () => ({
  dbConfigured: () => true, serverDb: () => ({ from: builder }), rpc: async () => null
}));
vi.mock('#lib/server/ai/settings.js', () => ({
  featureSettings: vi.fn(async () => ({ enabled: true, tier: 'careful', promptVersion: 1, budgetUsd: 5 })),
  monthSpend: vi.fn(async () => 0),
  enabledFeatureIds: vi.fn(async () => [])
}));
vi.mock('#lib/server/ai/usage-log.js', async (orig) => ({ ...(await orig()), logUsage: vi.fn(async () => {}) }));

const { validDay, fillName, documentParts, stepsFromForm } = await import('#lib/logic/summary.js');
const { stepsCalendar } = await import('#lib/logic/ics.js');
const summary = await import('#lib/ai-features/consultation-summary/server.js');
const passport = (await import('#lib/ai-features/consultation-summary/feature.js')).default;
const translation = await import('#lib/ai-features/summary-translation/server.js');
const translationPassport = (await import('#lib/ai-features/summary-translation/feature.js')).default;
const { canRun } = await import('#lib/server/ai/jobs.js');
const { clientSummary } = await import('#lib/server/db/summaries.js');
const { endScreenAi, runSummary, draftSummary } = await import('#lib/server/summary/prepare.js');
const { listTemplates } = await import('#lib/server/content/templates.js');
const { slotComponent } = await import('#lib/ai-features/registry.js');
const { slotData } = await import('#lib/server/ai/slot-data.js');
const { callAi } = await import('#lib/server/ai/gateway.js');
const { setProvider } = await import('#lib/server/ai/providers/index.js');

afterEach(() => { setProvider(null); for (const k of Object.keys(tables)) delete tables[k]; });

const C = '10000000-0000-4000-8000-000000000001';
const answer = {
  summary: 'Увольнение без приказа можно оспорить.',
  steps: [{ title: 'Требование', note: '', due: '2026-12-14', when: null }, { title: 'Жалоба', note: '', due: '2026-02-30', when: null }],
  template: 'demand', documentTitle: 'Требование о выплате', document: 'Руководителю [название]\nот [имя клиента]'
};

describe('summary rules', () => {
  it('checks real days, puts the name in, finds the gaps', () => {
    expect(validDay('2026-12-14')).toBe(true);
    expect(validDay('2026-02-30')).toBe(false);
    expect(validDay('14.12.2026')).toBe(false);
    expect(fillName('от [имя клиента]', 'Айгуль С.')).toBe('от Айгуль С.');
    expect(documentParts('с [дата приёма].')).toEqual([{ gap: false, text: 'с ' }, { gap: true, text: '[дата приёма]' }, { gap: false, text: '.' }]);
  });

  it('reads the steps of the form in order and drops empty ones', () => {
    const f = new FormData();
    for (const [t, d, w] of [['Требование', '2026-12-14', ''], ['', '', ''], ['Повторно', '', 'по необходимости']]) {
      f.append('step_title', t); f.append('step_note', ''); f.append('step_due', d); f.append('step_when', w);
    }
    expect(stepsFromForm(f)).toEqual([
      { title: 'Требование', note: '', due: '2026-12-14', when: null },
      { title: 'Повторно', note: '', due: null, when: 'по необходимости' }
    ]);
  });
});

describe('calendar file', () => {
  it('has one all-day event per dated step, and nothing without dates', () => {
    expect(stepsCalendar({ uid: 'x', title: 't', steps: [{ title: 'a', due: null }] })).toBeNull();
    const ics = /** @type {string} */ (stepsCalendar({ uid: 'x', title: 'Увольнение', steps: [{ title: 'Требование, письменно', due: '2026-12-31' }, { title: 'b', due: null }], now: new Date('2026-12-07T10:00:00Z') }));
    expect(ics).toContain('DTSTART;VALUE=DATE:20261231');
    expect(ics).toContain('DTEND;VALUE=DATE:20270101');
    expect(ics).toContain('SUMMARY:Требование\\, письменно');
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(ics.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });
});

describe('the AI parts', () => {
  it('both features are off by default and go to the client only after the lawyer', () => {
    expect(passport.defaultEnabled).toBe(false);
    expect(passport.humanReview).toBe(true);
    expect(translationPassport.defaultEnabled).toBe(false);
    expect(passport.runs).toBe('job');
  });

  it('the templates are only gaps and titles', () => {
    const all = listTemplates();
    expect(all.map((t) => t.id).sort()).toEqual(['application', 'complaint', 'demand']);
    expect(all.every((t) => t.body.includes('[имя клиента]') && !t.body.includes('<!--'))).toBe(true);
  });

  it('sends no name, phone or e-mail, and nothing without data', () => {
    const templates = listTemplates();
    expect(summary.buildRequest({ templates })).toBeNull();
    const req = summary.buildRequest({ date: '2026-12-07', topic: 'Увольнение', problem: 'Звоните +996 555 123 456, a@b.kg', transcript: [{ speaker: 'client', text: 'Уволили 28 ноября' }], templates });
    expect(req?.userData).toContain('Клиент: Уволили 28 ноября');
    expect(req?.userData).not.toContain('555');
    expect(req?.userData).not.toContain('a@b.kg');
  });

  it('keeps only real dates and a known template', () => {
    const templates = listTemplates();
    const out = /** @type {any} */ (summary.handleResponse({ ...answer, template: 'nonsense' }, { templates }));
    expect(out.steps.map((s) => s.due)).toEqual(['2026-12-14', null]);
    expect(templates.map((t) => t.id)).toContain(out.template);
    expect(/** @type {any} */ (summary.handleResponse(answer, { templates, template: 'complaint' })).template).toBe('complaint');
  });

  it('a translation must keep every step', () => {
    const input = { summary: 'x', steps: [{ title: 'a', note: '', when: null }] };
    expect(translation.handleResponse({ summary: 'y', steps: [] }, input)).toBeNull();
    expect(translation.handleResponse({ summary: 'y', steps: [{ title: 'b', note: '', when: 'z' }] }, input))
      .toEqual({ summary: 'y', steps: [{ title: 'b', note: '', when: null }] });
  });

  it('the gateway gives the summary more room and time', async () => {
    const complete = vi.fn(async () => ({ json: answer, inputTokens: 1, outputTokens: 1 }));
    setProvider({ complete });
    const res = await callAi('consultation-summary', { problem: 'x', templates: listTemplates() }, { lawyer: { aal: 'aal2' } });
    expect(res.ok).toBe(true);
    expect(complete.mock.calls[0][0]).toMatchObject({ maxTokens: passport.limits.maxTokens, timeoutMs: passport.limits.timeoutMs });
  });
});

describe('the job', () => {
  const job = (o) => ({ id: 'j', status: 'queued', attempts: 0, updatedAt: new Date().toISOString(), ...o });
  it('runs when queued or failed, not twice at once, not over the limit', () => {
    expect(canRun(job({}), 'consultation-summary')).toBe(true);
    expect(canRun(job({ status: 'failed', attempts: 1 }), 'consultation-summary')).toBe(true);
    expect(canRun(job({ status: 'running' }), 'consultation-summary')).toBe(false);
    expect(canRun(job({ status: 'running', updatedAt: '2026-01-01T00:00:00Z' }), 'consultation-summary')).toBe(true);
    expect(canRun(job({ status: 'failed', attempts: 3 }), 'consultation-summary')).toBe(false);
    expect(canRun(job({ status: 'done' }), 'consultation-summary')).toBe(false);
  });

  it('saves the AI draft with the client name put in by the site', async () => {
    const insert = vi.fn(async () => {});
    const ai = vi.fn(async () => ({ ok: true, data: summary.handleResponse(answer, { templates: listTemplates() }) }));
    const state = { consultation: { id: C, topic: 't', problem: 'p', startsAt: '2026-12-07T09:00:00Z', clientName: 'Айгуль С.' }, summary: null, job: job({}) };
    const res = await runSummary(/** @type {any} */ ({}), {}, state, { ai, insert, transcript: async () => [], run: async (_j, _f, work) => ((await work()) ? 'done' : 'failed') });
    expect(res).toBe('done');
    expect(insert.mock.calls[0][2].document).toContain('от Айгуль С.');
    expect(JSON.stringify(ai.mock.calls[0][1])).not.toContain('Айгуль');
  });

  it('AI off: the job fails and nothing is saved', async () => {
    const insert = vi.fn();
    const state = { consultation: { id: C, topic: 't', problem: 'p', startsAt: '2026-12-07T09:00:00Z', clientName: 'A' }, summary: null, job: job({}) };
    const res = await runSummary(/** @type {any} */ ({}), {}, state, { ai: async () => ({ ok: false }), insert, transcript: async () => [], run: async (_j, _f, work) => ((await work()) ? 'done' : 'failed') });
    expect(res).toBe('failed');
    expect(insert).not.toHaveBeenCalled();
    expect(await draftSummary(/** @type {any} */ ({}), {}, state.consultation, undefined, { ai: async () => ({ ok: false }), transcript: async () => [] })).toBeNull();
  });
});

describe('the client', () => {
  const sum = (status) => ({ consultation_id: C, status, summary: 'Коротко', steps: [], document: 'Текст', document_title: 'Т', template: 'demand', translation: null, by_ai: true, sent_at: null });
  it('sees nothing of a draft or a reviewed summary, only «готовится»', async () => {
    tables.consultations = [{ id: C, client_id: 'me', status: 'ended' }];
    tables.consultation_summaries = [sum('reviewed')];
    expect(await clientSummary(C, 'me')).toEqual({ state: 'pending' });
    tables.consultation_summaries = [sum('sent')];
    expect(await clientSummary(C, 'me')).toMatchObject({ state: 'sent', summary: 'Коротко', document: 'Текст' });
  });

  it('never sees another client\'s summary', async () => {
    tables.consultations = [{ id: C, client_id: 'me', status: 'ended' }];
    tables.consultation_summaries = [sum('sent')];
    expect(await clientSummary(C, 'someone-else')).toBeNull();
  });

  it('nothing to wait for: the usual end screen', async () => {
    tables.consultations = [{ id: C, client_id: 'me', status: 'ended' }];
    expect(await clientSummary(C, 'me')).toBeNull();
    expect(await endScreenAi({ id: C }, 'me', { enabled: async () => [] })).toEqual([]);
  });
});

describe('off → the site is as before', () => {
  it('no component in the end screen, the card or the page without the feature', async () => {
    for (const slot of ['room.end', 'cabinet.consultation.after', 'cabinet.consultation.summary']) expect(slotComponent(slot, [])).toBeNull();
    expect(await slotData('cabinet.consultation.after', [], { slot: 'cabinet.consultation.after', ids: [C] })).toBeNull();
    expect(await endScreenAi({ id: C }, 'me', { enabled: async () => [], client: async () => null })).toEqual([]);
  });

  it('on: the end screen may show the summary', async () => {
    expect(await endScreenAi({ id: C }, 'me', { enabled: async () => ['consultation-summary'] })).toEqual(['consultation-summary']);
    expect(slotComponent('room.end', ['consultation-summary'])).not.toBeNull();
  });
});
