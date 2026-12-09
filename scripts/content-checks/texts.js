// Text rules (spec 5.6): no price, phone or e-mail written out — only placeholders; known placeholders;
// the same text under two keys is a warning.
import { lineOfKey } from './json.js';
import { lineOf } from './report.js';

const PRICE = /\d[\d  ]*\s?сом(?![а-яёңөү])/iu;
const PHONE = /\+\s?996|\b0\d{3}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}\b/;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PLACEHOLDER = /\{([a-zA-Z][\w.]*)\}/g;

/** Check one text. strictPlaceholders: only global placeholders are allowed (pages and blocks). */
export function checkText(text, { file, line, report, globals, siteKeys, strictPlaceholders }) {
  if (PRICE.test(text)) report.error(file, line, 'цена написана цифрами — пишите {price} {currency}, тогда она поменяется везде сама');
  if (PHONE.test(text)) report.error(file, line, 'номер телефона написан цифрами — пишите {site.whatsapp}');
  if (EMAIL.test(text)) report.error(file, line, 'почта написана прямо в тексте — пишите {site.email}');
  for (const [, name] of text.matchAll(PLACEHOLDER)) {
    if (name.startsWith('site.') && !siteKeys.includes(name)) {
      report.error(file, line, `неизвестная подстановка {${name}}. Можно: ${globals.map((g) => `{${g}}`).join(', ')}`);
    } else if (strictPlaceholders && !globals.includes(name)) {
      report.error(file, line, `неизвестная подстановка {${name}}. Можно: ${globals.map((g) => `{${g}}`).join(', ')}`);
    }
  }
}

/** Text rules for all i18n values, plus duplicate-text warnings. */
export function checkI18nTexts(parsed, ctx) {
  const byText = new Map();
  for (const p of parsed) {
    for (const [key, value] of Object.entries(p.dict)) {
      if (key === '_help' || typeof value !== 'string') continue;
      checkText(value, { ...ctx, file: p.file, line: lineOfKey(p.text, key), strictPlaceholders: false });
      if (p.lang !== 'ru' || value.length < 4) continue;
      const list = byText.get(value) ?? [];
      list.push({ key, file: p.file, text: p.text });
      byText.set(value, list);
    }
  }
  for (const [value, list] of byText) {
    if (list.length < 2) continue;
    const first = list[0];
    ctx.report.warn(first.file, lineOfKey(first.text, first.key),
      `одинаковый текст «${value}» под ключами ${list.map((l) => `"${l.key}"`).join(', ')} — лучше оставить один ключ`);
  }
}

/** Text rules for a markdown body (simple pages and blocks). */
export function checkMarkdownText(body, bodyStartLine, ctx) {
  body.split('\n').forEach((lineText, i) => {
    checkText(lineText, { ...ctx, line: bodyStartLine + i, strictPlaceholders: true });
  });
}

export { lineOf };
