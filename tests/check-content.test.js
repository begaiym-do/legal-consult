// check:content explains mistakes in Russian with a line number (spec 5.5, 5.6).
import { describe, expect, it } from 'vitest';
import { createReport } from '../scripts/content-checks/report.js';
import { parseJson } from '../scripts/content-checks/json.js';
import { checkText } from '../scripts/content-checks/texts.js';
import { runChecks } from '../scripts/check-content.js';

const ctx = (report) => ({
  report,
  file: '/x/t.json',
  line: 1,
  globals: ['price', 'currency', 'site.whatsapp', 'site.email'],
  siteKeys: ['site.whatsapp', 'site.email'],
  strictPlaceholders: true
});

describe('check:content', () => {
  it('finds a missing comma and names the line', () => {
    const report = createReport('/x');
    parseJson('/x/i18n/ru.json', '{\n  "a": "1"\n  "b": "2"\n}', report);
    expect(report.errors[0]).toMatchObject({ line: 2, message: 'не хватает запятой в конце строки' });
  });

  it('finds an extra trailing comma', () => {
    const report = createReport('/x');
    parseJson('/x/i18n/ru.json', '{\n  "a": "1",\n}', report);
    expect(report.errors[0].message).toMatch(/лишняя запятая/);
    expect(report.errors[0].line).toBe(2);
  });

  it('rejects a price, phone or e-mail written out instead of a placeholder', () => {
    const report = createReport('/x');
    checkText('100 сом за минуту', ctx(report));
    checkText('Пишите +996 555 123 456', ctx(report));
    checkText('mail@example.com', ctx(report));
    expect(report.errors).toHaveLength(3);
    const ok = createReport('/x');
    checkText('{price} {currency} за минуту, {site.whatsapp}', ctx(ok));
    expect(ok.errors).toHaveLength(0);
  });

  it('rejects an unknown placeholder', () => {
    const report = createReport('/x');
    checkText('{foo}', ctx(report));
    expect(report.errors[0].message).toMatch(/неизвестная подстановка \{foo\}/);
  });

  it('passes on the project as it is', async () => {
    const { report } = await runChecks();
    expect(report.errors).toEqual([]);
  });
});

describe('check:content — colours', () => {
  it('rejects a colour written in a component style, allows it in tokens.css', async () => {
    const fs = await import('node:fs');
    const os = await import('node:os');
    const path = await import('node:path');
    const { checkColors } = await import('../scripts/content-checks/colors.js');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'colors-'));
    fs.mkdirSync(path.join(dir, 'src/styles'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src/styles/tokens.css'), ':root { --bg: #FFFFFF; }');
    fs.writeFileSync(path.join(dir, 'src/A.svelte'), '{#if x}<a href="#how">x</a>{/if}\n<style>\n  a { color: #1F2E4D; }\n</style>');
    const report = createReport(dir);
    checkColors(dir, report);
    expect(report.errors).toHaveLength(1);
    expect(report.errors[0].line).toBe(3);
    fs.rmSync(dir, { recursive: true });
  });
});
