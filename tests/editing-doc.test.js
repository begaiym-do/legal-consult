// Section 14, item 47: docs/EDITING.md matches the project — every file it names exists, every file of texts
// is in it, every switch of config/features.js is named, and the «Что сейчас на сайте» table is true.
import { existsSync, globSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import features from '#config/features.js';

const doc = readFileSync('docs/EDITING.md', 'utf8');

describe('docs/EDITING.md', () => {
  it('every file it names exists', () => {
    const paths = [...doc.matchAll(/`((?:src|content|static|docs|scripts|supabase)\/[^`\s]+)`/g)].map((m) => m[1]);
    expect(paths.length).toBeGreaterThan(10);
    for (const p of paths) {
      if (/[<*]/.test(p)) {
        const dir = p.slice(0, p.search(/[<*]/));
        expect(existsSync(dir), p).toBe(true);
      } else {
        expect(existsSync(p.replace(/\/$/, '')), p).toBe(true);
      }
    }
  });

  it('every file of site texts is in it (names of AI features are one row)', () => {
    const files = globSync('src/lib/**/ru.json').concat(globSync('src/lib/i18n/*.ru.json'))
      .filter((f) => !f.includes('/_template/') && !f.includes('/showcase/'));
    for (const f of files) {
      const keys = Object.keys(JSON.parse(readFileSync(f, 'utf8'))).filter((k) => k !== '_help');
      if (keys.length && keys.every((k) => k.startsWith('aiFeature.'))) continue;
      expect(doc.includes(f), `${f} is not in docs/EDITING.md`).toBe(true);
    }
  });

  it('names every switch of config/features.js', () => {
    for (const key of Object.keys(features)) expect(doc.includes(`${key}:`) || doc.includes(`\`${key}\``), key).toBe(true);
  });

  it('the simple pages table says which pages exist and which are hidden', () => {
    for (const file of readdirSync('content/pages/ru').filter((f) => f.endsWith('.md'))) {
      const draft = /^draft:\s*true/m.test(readFileSync(`content/pages/ru/${file}`, 'utf8'));
      const row = doc.split('\n').find((l) => l.includes(`content/pages/ru/${file}\``) && l.startsWith('| `/'));
      expect(row, file).toBeTruthy();
      expect(row?.includes('draft: true'), file).toBe(draft);
    }
  });
});
