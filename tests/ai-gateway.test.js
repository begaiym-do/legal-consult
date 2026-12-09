// AI core in stage 0: the gateway always answers AI_OFF; the registry finds no live features yet.
import { describe, expect, it } from 'vitest';
import { callAi } from '#lib/server/ai/gateway.js';
import { listFeatures, isEnabled, slotComponent } from '#lib/ai-features/registry.js';

describe('AI gateway', () => {
  it('answers AI_OFF for any feature, known or not', async () => {
    const who = { client: null, lawyer: null };
    expect(await callAi('intake-helper', { text: 'x' }, who)).toEqual({ ok: false, code: 'AI_OFF' });
    expect(await callAi('does-not-exist', null, who)).toEqual({ ok: false, code: 'AI_OFF' });
  });

  it('does not register the template', () => {
    expect(listFeatures().map((f) => f.id)).not.toContain('_template');
    expect(isEnabled('_template')).toBe(false);
  });

  it('leaves slots with their usual content when no feature is enabled', () => {
    expect(slotComponent('booking.problem', [])).toBeNull();
  });
});
