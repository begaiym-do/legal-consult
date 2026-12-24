// AI features are off by default (rule 25) and the site works as before without them (rule 11).
import { describe, expect, it } from 'vitest';
import { callAi } from '#lib/server/ai/gateway.js';
import { enabledFeatureIds } from '#lib/server/ai/settings.js';
import { getPrompt } from '#lib/server/ai/prompts.js';
import { listFeatures, isEnabled, slotComponent } from '#lib/ai-features/registry.js';
import { parseIntake } from '#lib/server/booking/intake-form.js';

describe('AI registry', () => {
  it('does not register the template', () => {
    expect(listFeatures().map((f) => f.id)).not.toContain('_template');
    expect(isEnabled('_template')).toBe(false);
  });
  it('every feature is off by default and has its v1 prompt', () => {
    for (const f of listFeatures()) {
      expect(f.defaultEnabled, f.id).toBe(false);
      expect(isEnabled(f.id), f.id).toBe(false);
      expect(getPrompt(f.id, 1), f.id).toBeTruthy();
    }
  });
});

describe('AI off: the site works as before', () => {
  it('no database settings = no enabled features, gateway answers AI_OFF', async () => {
    expect(await enabledFeatureIds()).toEqual([]);
    expect(await callAi('intake-helper', { story: 'x' }, { ip: 'h', consent: true })).toEqual({ ok: false, code: 'AI_OFF' });
    expect(await callAi('prep-checklist', { problem: 'x' }, { ip: 'h', consent: true })).toEqual({ ok: false, code: 'AI_OFF' });
  });
  it('booking slots keep their usual content', () => {
    expect(slotComponent('booking.problem', [])).toBeNull();
    expect(slotComponent('booking.confirmed', [])).toBeNull();
    expect(slotComponent('booking.problem', ['intake-helper'])).toBeTypeOf('function');
  });
  it('the usual booking form gives empty helper fields', () => {
    const form = new FormData();
    form.set('problem', 'Уволили');
    expect(parseIntake(form)).toEqual({ story: '', aiConsent: false, topic: '', shortVersion: '', answers: [] });
  });
  it('helper fields are cut to their limits', () => {
    const form = new FormData();
    form.set('story', 'x'.repeat(5000));
    form.set('aiConsent', 'on');
    form.set('aiAnswers', JSON.stringify([{ q: 'Когда?', a: 'В ноябре' }, { q: '', a: 'x' }, 1, 2, 3]));
    const r = parseIntake(form);
    expect(r.story).toHaveLength(3000);
    expect(r.aiConsent).toBe(true);
    expect(r.answers).toEqual([{ q: 'Когда?', a: 'В ноябре' }]);
  });
});
