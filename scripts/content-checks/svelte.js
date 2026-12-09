// No Russian or Kyrgyz letters in .svelte files: every text lives in i18n (spec 5.6, rule 3).
import path from 'node:path';
import { walk, read } from './files.js';

const CYRILLIC = /[Ѐ-ӿ]/;

export function checkSvelte(root, report) {
  for (const file of walk(path.join(root, 'src'), (n) => n.endsWith('.svelte'))) {
    read(file).split('\n').forEach((line, i) => {
      if (CYRILLIC.test(line)) {
        report.error(file, i + 1, 'текст прямо в разметке — перенесите его в i18n/*.json и вставьте через t(\'ключ\')');
      }
    });
  }
}
