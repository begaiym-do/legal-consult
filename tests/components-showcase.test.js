// Every shared component is shown in /dev/components (spec 5.6), and the showcase never opens on the live site.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { showcaseAllowed } from '../src/lib/server/dev/showcase.js';

const root = path.resolve(import.meta.dirname, '..');
const componentsDir = path.join(root, 'src/lib/components');
const showcaseDir = path.join(root, 'src/lib/features/showcase');
// Field is the frame of every input; it is shown through TextField, TextArea and PhoneField.
const SHOWN_INSIDE_OTHERS = new Set(['ui/Field.svelte']);

const showcaseSource = fs
  .readdirSync(showcaseDir)
  .filter((f) => f.endsWith('.svelte'))
  .map((f) => fs.readFileSync(path.join(showcaseDir, f), 'utf8'))
  .join('\n');

describe('/dev/components', () => {
  for (const group of ['ui', 'shared', 'layout', 'blocks']) {
    const files = fs.readdirSync(path.join(componentsDir, group)).filter((f) => f.endsWith('.svelte'));
    for (const file of files) {
      const rel = `${group}/${file}`;
      if (SHOWN_INSIDE_OTHERS.has(rel)) continue;
      it(`shows ${rel}`, () => {
        expect(showcaseSource).toContain(`#lib/components/${rel}`);
      });
    }
  }

  it('is hidden on the live site and shown in development and previews', () => {
    expect(showcaseAllowed(false, 'production')).toBe(false);
    expect(showcaseAllowed(false, undefined)).toBe(false);
    expect(showcaseAllowed(false, 'preview')).toBe(true);
    expect(showcaseAllowed(true, 'production')).toBe(true);
  });
});
