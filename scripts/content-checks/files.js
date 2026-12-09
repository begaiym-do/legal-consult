// Small file helpers for the content checks.
import fs from 'node:fs';
import path from 'node:path';

/** All files under dir (recursively) whose name matches test. */
export function walk(dir, test) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, test));
    else if (test(entry.name)) out.push(full);
  }
  return out.sort();
}

export const read = (file) => fs.readFileSync(file, 'utf8');
export const exists = (file) => fs.existsSync(file);
