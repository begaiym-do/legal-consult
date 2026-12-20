// Every error code the database can send is known to the site and has a text for people.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DB_ERROR_CODES, DbError, fromPostgres, fromResult } from '../src/lib/server/db/errors.js';
import ru from '../src/lib/i18n/common.ru.json';
import ky from '../src/lib/i18n/common.ky.json';

const root = path.resolve(import.meta.dirname, '..');
const sql = fs.readFileSync(path.join(root, 'supabase/all_migrations.sql'), 'utf8');
const raised = new Set([
  ...[...sql.matchAll(/private\.fail\('([A-Z_]+)'/g)].map((m) => m[1]),
  ...[...sql.matchAll(/'error', '([A-Z_]+)'/g)].map((m) => m[1])
]);

describe('database errors', () => {
  it('every code raised by the database is known', () => {
    for (const code of raised) expect(DB_ERROR_CODES, code).toContain(code);
  });

  it('every known code has a Russian text and a Kyrgyz entry', () => {
    for (const code of DB_ERROR_CODES) {
      const key = new DbError(code).key;
      expect(ru[key], key).toBeTruthy();
      expect(ky[key], key).toBeTruthy();
    }
  });

  it('reads a raised code with its details', () => {
    const e = fromPostgres({ code: 'P0001', message: 'LOCKED', details: '{"until":"2026-12-10T10:00:00Z"}' });
    expect(e.code).toBe('LOCKED');
    expect(e.params).toEqual({ until: '2026-12-10T10:00:00Z' });
    expect(e.key).toBe('db.error.LOCKED');
  });

  it('maps Postgres codes: no access, failed check, unknown', () => {
    expect(fromPostgres({ code: '42501', message: 'permission denied' }).code).toBe('FORBIDDEN');
    expect(fromPostgres({ code: '23514', message: 'check' }).code).toBe('INVALID_DATA');
    expect(fromPostgres({ code: 'XX000', message: 'boom' }).key).toBe('error.generic');
    expect(fromPostgres({ code: 'P0001', message: 'SOMETHING_NEW' }).code).toBe('UNKNOWN');
  });

  it('reads {ok: false} answers and lets {ok: true} through', () => {
    expect(fromResult({ ok: false, error: 'WRONG_CODE', attemptsLeft: 2 })).toMatchObject({ code: 'WRONG_CODE', params: { attemptsLeft: 2 } });
    expect(fromResult({ ok: true })).toBeNull();
    expect(fromResult(null)).toBeNull();
  });
});
