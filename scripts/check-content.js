// npm run check:content — checks the files the owner edits by hand (spec 5.5, 5.6).
// Messages are in Russian, with file and line. Exit code 1 = errors (red cross on the pull request).
// node scripts/check-content.js --todo-ky — also print what is not yet translated into Kyrgyz.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createReport, printReport } from './content-checks/report.js';
import { checkI18n } from './content-checks/json.js';
import { checkI18nTexts } from './content-checks/texts.js';
import { checkPages } from './content-checks/pages.js';
import { checkConfig, checkHints } from './content-checks/config.js';
import { checkSvelte } from './content-checks/svelte.js';
import { checkColors } from './content-checks/colors.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function runChecks(dir = root) {
  const report = createReport(dir);
  const { GLOBAL_PLACEHOLDERS } = await import('../src/lib/i18n/substitute.js');
  const { blockNames } = await import('../src/lib/components/blocks/registry.js');
  const ctx = {
    report,
    globals: GLOBAL_PLACEHOLDERS,
    siteKeys: GLOBAL_PLACEHOLDERS.filter((g) => g.startsWith('site.')),
    knownBlocks: blockNames
  };

  const { parsed, failed } = checkI18n(dir, report);
  checkI18nTexts(parsed, ctx);
  const ruKeys = new Set(parsed.filter((p) => p.lang === 'ru').flatMap((p) => Object.keys(p.dict)));
  const todoPages = checkPages(dir, ctx);
  await checkConfig(dir, { report, ruKeys, i18nFailed: failed });
  checkHints(dir, report);
  checkSvelte(dir, report);
  checkColors(dir, report);

  const todoKeys = parsed
    .filter((p) => p.lang === 'ky')
    .flatMap((p) => Object.entries(p.dict).filter(([k, v]) => k !== '_help' && String(v).startsWith('TODO-KY')).map(([k]) => k));
  return { report, todoKy: [...todoKeys.map((k) => `надпись ${k}`), ...todoPages] };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { report, todoKy } = await runChecks();
  printReport(report);
  if (process.argv.includes('--todo-ky')) {
    console.log(`\nTODO-KY — ещё нет кыргызского текста (${todoKy.length}):`);
    for (const item of todoKy) console.log(`- ${item}`);
  }
  process.exit(report.errors.length ? 1 : 0);
}
