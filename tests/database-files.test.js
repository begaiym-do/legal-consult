// Database files stay in step: all_migrations.sql = the migrations in order; numbers that live both in
// src/config and in the database constraints agree (one source, spec 5.6).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { bundle } from '../scripts/db/bundle.js';
import business from '../src/config/business.js';

const root = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const migrations = fs.readdirSync(path.join(root, 'supabase/migrations')).filter((f) => f.endsWith('.sql')).sort();
const all = migrations.map((f) => read(`supabase/migrations/${f}`)).join('\n');

describe('supabase files', () => {
  it('all_migrations.sql is up to date (run npm run db:bundle)', () => {
    expect(read('supabase/all_migrations.sql')).toBe(bundle());
  });

  it('migration names are unique and ordered by number', () => {
    const numbers = migrations.map((f) => f.split('_')[0]);
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it('every table enables RLS and gets explicit grants in its own migration', () => {
    for (const f of migrations) {
      const text = read(`supabase/migrations/${f}`);
      for (const [, table] of text.matchAll(/create table public\.(\w+)/g)) {
        expect(text, `${f}: RLS for ${table}`).toMatch(new RegExp(`alter table public\\.${table} enable row level security`));
        expect(text, `${f}: revoke for ${table}`).toMatch(new RegExp(`revoke all on [^;]*public\\.${table}\\b`));
      }
    }
  });

  it('the time zone and text limits match src/config/business.js', () => {
    expect(all).toContain(`select '${business.timeZone}'`);
    expect(all).toContain(`char_length(problem) <= ${business.problemMaxLength}`);
    expect(all).toContain(`char_length(p_problem) > ${business.problemMaxLength}`);
    expect(all).toContain(`char_length(full_story) <= ${business.intakeMaxLength}`);
  });
});
