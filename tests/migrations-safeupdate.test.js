// Supabase runs PostgREST requests with safeupdate: UPDATE and DELETE without WHERE fail there
// (not in a plain local PostgreSQL), so every such statement in the migrations must have a WHERE.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Loaded before the rule was known; fixed by a later migration (20261224000100).
const FIXED_LATER = ['20261223000100_save_schedule.sql'];
const dir = 'supabase/migrations';

describe('migrations and safeupdate', () => {
  it('UPDATE and DELETE always have a WHERE', () => {
    const bad = [];
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.sql') && !FIXED_LATER.includes(n))) {
      const sql = readFileSync(`${dir}/${f}`, 'utf8').replace(/--.*$/gm, '');
      for (const m of sql.matchAll(/\b(update|delete\s+from)\s+(public|private)\.\w+[^;]*;/gi)) {
        if (!/\bwhere\b/i.test(m[0])) bad.push(`${f}: ${m[0].slice(0, 60)}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
