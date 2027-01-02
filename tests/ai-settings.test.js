// Stage 13: Settings → AI — switches only for known features (all off to begin with), one budget for all AI,
// checked numbers, and the nightly cleanup that deletes files first and forgets only what is gone.
import { describe, expect, it, vi } from 'vitest';
import ru from '../src/lib/features/ai-settings/i18n/ru.json' with { type: 'json' };

vi.mock('$app/env/private', () => ({ CRON_SECRET: 'night-secret' }));
const db = { on: false, tables: /** @type {Record<string, any>} */ ({}), spend: 0 };
vi.mock('#lib/server/db/connection.js', async (orig) => ({
  ...(await orig()),
  dbConfigured: () => db.on,
  serverDb: () => ({
    from: (t) => { const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: db.tables[t] ?? null, error: null }) }; return q; },
    rpc: async () => ({ data: db.spend, error: null })
  })
}));

const { parseBudget, parseDays, groupFeatures, spentShare, GROUPS } = await import('#lib/logic/ai-settings.js');
const { listFeatures } = await import('#lib/ai-features/registry.js');
const { readAiSettings, saveFeature } = await import('#lib/server/db/ai-settings.js');
const { runCleanup } = await import('#lib/server/cleanup.js');
const { GET } = await import('../src/routes/api/cron/cleanup/+server.js');
const { translate } = await import('#lib/i18n/translate.js');
const { featureSettings, monthSpend } = await import('#lib/server/ai/settings.js');

describe('one budget for all AI', () => {
  it('every feature gets the same monthly budget; the spend is of all features', async () => {
    db.on = true;
    db.tables = { ai_features: { enabled: true, model_tier: 'fast', prompt_version: 1 }, lawyer_settings: { ai_monthly_budget_usd: '20.00' } };
    db.spend = 3.18;
    expect(await featureSettings('live-notes')).toEqual({ enabled: true, tier: 'fast', promptVersion: 1, budgetUsd: 20 });
    expect(await monthSpend()).toBe(3.18);
    db.tables = { lawyer_settings: { ai_monthly_budget_usd: '20.00' } };
    expect((await featureSettings('live-notes')).enabled).toBe(false);
    db.on = false;
  });
});

describe('what the lawyer types', () => {
  it('budget in dollars: comma or dot, empty is 0, no minus or letters', () => {
    expect(parseBudget('20')).toEqual({ ok: true, value: 20 });
    expect(parseBudget('7,5')).toEqual({ ok: true, value: 7.5 });
    expect(parseBudget('')).toEqual({ ok: true, value: 0 });
    for (const bad of ['-1', 'abc', '1.234', '200000']) expect(parseBudget(bad).ok).toBe(false);
  });

  it('days: 1…3650; empty only where «keep until deleted» is allowed', () => {
    expect(parseDays('30', false)).toEqual({ ok: true, value: 30 });
    expect(parseDays('', true)).toEqual({ ok: true, value: null });
    expect(parseDays('', false).ok).toBe(false);
    for (const bad of ['0', '3651', '2.5', 'x']) expect(parseDays(bad, true).ok).toBe(false);
  });

  it('the bar never goes past the end', () => {
    expect(spentShare(3, 20)).toBeCloseTo(0.15);
    expect(spentShare(30, 20)).toBe(1);
    expect(spentShare(0, 0)).toBe(0);
  });
});

describe('the features on the page', () => {
  it('every feature is in a group, has a name and a line in Russian, and is off by default', () => {
    for (const f of listFeatures()) {
      expect(GROUPS).toContain(f.group);
      expect(f.defaultEnabled).toBe(false);
      expect(translate('ru', `aiFeature.${f.id}.name`)).not.toBe(`aiFeature.${f.id}.name`);
      expect(translate('ru', `aiFeature.${f.id}.about`)).not.toBe(`aiFeature.${f.id}.about`);
    }
    expect(groupFeatures(listFeatures()).map((g) => g.group)).toEqual(GROUPS);
    for (const g of GROUPS) expect(ru[`aiSettings.group.${g}`]).toBeTruthy();
  });

  it('with no rows every switch is off and nothing is spent (the site as without AI)', async () => {
    const q = { select: () => q, order: () => q, limit: () => q, maybeSingle: () => q, then: (ok) => ok({ data: null, error: null }) };
    const sb = { from: () => q, rpc: async () => ({ data: {}, error: null }) };
    const s = await readAiSettings(/** @type {any} */ (sb));
    expect(s.features.every((f) => !f.enabled && f.spentUsd === 0)).toBe(true);
    expect(s.budgetUsd).toBe(0);
    expect(s.retention).toMatchObject({ transcript: 30, aiLog: 365, documents: null, receipts: null });
  });

  it('only a feature the site knows can be switched', async () => {
    const upsert = vi.fn(async () => ({ error: null }));
    const sb = { from: () => ({ upsert }) };
    await expect(saveFeature(/** @type {any} */ (sb), 'steal-data', true)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await saveFeature(/** @type {any} */ (sb), 'live-notes', true);
    expect(upsert).toHaveBeenCalledWith({ id: 'live-notes', enabled: true }, { onConflict: 'id' });
  });
});

describe('the nightly cleanup', () => {
  /** @param {any} cleanup @param {(bucket: string, paths: string[]) => any} remove */
  function fakeDb(cleanup, remove) {
    const calls = [];
    return {
      calls,
      rpc: async (name, args) => { calls.push([name, args]); return { data: name === 'run_retention_cleanup' ? cleanup : null, error: null }; },
      storage: { from: (bucket) => ({ remove: async (paths) => { calls.push(['remove', bucket, paths]); return remove(bucket, paths); } }) }
    };
  }

  it('deletes the files, forgets only those gone, and logs numbers', async () => {
    const db = fakeDb(
      { transcriptSegments: 4, aiLog: 2, technical: 7, receiptFiles: ['r/1.jpg'], documentFiles: ['d/1.pdf'] },
      (bucket) => ({ error: bucket === 'client-documents' ? { message: 'x' } : null })
    );
    const r = await runCleanup(db);
    expect(r).toEqual({ transcriptSegments: 4, aiLog: 2, technical: 7, receiptFiles: 1, documentFiles: 0, filesLeft: 1 });
    expect(db.calls).toContainEqual(['forget_files', { p_receipts: ['r/1.jpg'], p_documents: [] }]);
    expect(db.calls.at(-1)).toEqual(['record_cleanup', { p_result: r }]);
  });

  it('without saved settings it only logs that it was skipped', async () => {
    const db = fakeDb({ skipped: 'SETTINGS_MISSING' }, () => ({ error: null }));
    expect(await runCleanup(db)).toEqual({ skipped: 'SETTINGS_MISSING' });
    expect(db.calls.map((c) => c[0])).toEqual(['run_retention_cleanup', 'record_cleanup']);
  });

  it('the cron address answers only with the secret', async () => {
    const res = await GET(/** @type {any} */ ({ request: new Request('http://x/api/cron/cleanup') }));
    expect(res.status).toBe(401);
    const wrong = await GET(/** @type {any} */ ({ request: new Request('http://x', { headers: { authorization: 'Bearer nope' } }) }));
    expect(wrong.status).toBe(401);
    const right = await GET(/** @type {any} */ ({ request: new Request('http://x', { headers: { authorization: 'Bearer night-secret' } }) }));
    expect(right.status).toBe(503);
  });
});
