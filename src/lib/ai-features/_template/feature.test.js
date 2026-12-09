// Every AI feature has these tests (spec 5.2): passport shape, off by default, schema, path without AI.
import { describe, expect, it } from 'vitest';
import passport from './feature.js';
import { responseSchema } from './schema.js';
import { callAi } from '#lib/server/ai/gateway.js';

describe('AI feature template', () => {
  it('has a complete passport and is off by default', () => {
    for (const key of ['id', 'slots', 'audience', 'model', 'prompt', 'consent', 'humanReview', 'runs', 'limits', 'defaultEnabled']) {
      expect(passport).toHaveProperty(key);
    }
    expect(passport.defaultEnabled).toBe(false);
    expect(['fast', 'careful']).toContain(passport.model);
  });

  it('rejects an answer that does not match the schema', () => {
    expect(responseSchema.safeParse({ text: 'ok' }).success).toBe(true);
    expect(responseSchema.safeParse({ wrong: 1 }).success).toBe(false);
  });

  it('answers AI_OFF while the feature is off', async () => {
    expect(await callAi(passport.id, { text: 'x' }, { client: null, lawyer: null })).toEqual({ ok: false, code: 'AI_OFF' });
  });
});
