// Simple pages (content/pages) and block texts (content/blocks): header, address, images, blocks, texts.
import path from 'node:path';
import { walk, read, exists } from './files.js';
import { checkMarkdownText } from './texts.js';
import { parseFrontMatter } from '../../src/lib/logic/front-matter.js';
import { RESERVED_SLUGS, SLUG_PATTERN } from '../../src/lib/logic/reserved-slugs.js';
import { blockNames, imageLinks } from '../../src/lib/features/pages/markdown.js';

const BOOLEAN_KEYS = ['menu', 'footer', 'cta', 'draft'];
const KNOWN_KEYS = ['title', 'description', 'order', 'ky', ...BOOLEAN_KEYS];

export function checkPages(root, ctx) {
  const { report, knownBlocks } = ctx;
  const dir = path.join(root, 'content/pages');
  const files = walk(dir, (n) => n.endsWith('.md'));
  const ruSlugs = new Set(files.filter((f) => f.includes('/pages/ru/')).map((f) => path.basename(f, '.md')));
  const todoKy = [];

  for (const file of files) {
    const lang = file.match(/\/pages\/(ru|ky)\//)?.[1];
    const slug = path.basename(file, '.md');
    if (!lang) {
      report.error(file, undefined, 'страница должна лежать в папке content/pages/ru/ или content/pages/ky/');
      continue;
    }
    if (!SLUG_PATTERN.test(slug)) report.error(file, undefined, 'имя файла — только маленькие латинские буквы, цифры и дефис (например, faq.md)');
    if (RESERVED_SLUGS.includes(slug)) report.error(file, undefined, `адрес /${slug} занят сайтом — переименуйте файл`);
    if (lang === 'ky' && !ruSlugs.has(slug)) report.error(file, undefined, `нет русской версии content/pages/ru/${slug}.md`);

    const source = read(file);
    const { data, body, bodyStartLine, error } = parseFrontMatter(source);
    if (error) {
      const why = {
        NO_FRONT_MATTER: 'в начале файла нет шапки: первая строка должна быть ---',
        UNCLOSED_FRONT_MATTER: 'шапка не закрыта: после неё нужна строка ---',
        BAD_LINE: 'в шапке строка должна выглядеть как «ключ: значение»'
      }[error.message];
      report.error(file, error.line, why);
      continue;
    }
    if (!data.title) report.error(file, 2, 'в шапке нет title (заголовок страницы)');
    if (!data.description) report.error(file, 2, 'в шапке нет description (описание для поисковиков)');
    for (const key of BOOLEAN_KEYS) {
      if (key in data && typeof data[key] !== 'boolean') report.error(file, keyLine(source, key), `${key} — только true или false`);
    }
    if ('order' in data && typeof data.order !== 'number') report.error(file, keyLine(source, 'order'), 'order — только число');
    if ('ky' in data && (lang !== 'ky' || data.ky !== 'todo')) report.error(file, keyLine(source, 'ky'), 'ky: todo пишется только в файлах из папки ky/');
    for (const key of Object.keys(data)) {
      if (!KNOWN_KEYS.includes(key)) report.warn(file, keyLine(source, key), `неизвестный ключ шапки «${key}» — он ни на что не влияет`);
    }

    checkBody(file, body, bodyStartLine, { ...ctx, knownBlocks, root });
    if (lang === 'ru' && data.draft !== true && !exists(path.join(dir, 'ky', `${slug}.md`))) todoKy.push(`страница /${slug}`);
    if (lang === 'ky' && data.ky === 'todo') todoKy.push(`страница /${slug}`);
  }

  for (const file of walk(path.join(root, 'content/blocks'), (n) => n.endsWith('.md'))) {
    checkBody(file, read(file), 1, { ...ctx, knownBlocks, root });
  }
  return todoKy;
}

function checkBody(file, body, startLine, ctx) {
  const { report, knownBlocks, root } = ctx;
  checkMarkdownText(body, startLine, { ...ctx, file });
  const lines = body.split('\n');
  for (const name of blockNames(body)) {
    if (!knownBlocks.includes(name)) {
      const at = lines.findIndex((l) => l.includes(`[[block:${name}]]`));
      report.error(file, startLine + at, `неизвестный блок [[block:${name}]]. Можно: ${knownBlocks.length ? knownBlocks.join(', ') : 'блоков пока нет'}`);
    }
  }
  for (const src of imageLinks(body)) {
    const at = lines.findIndex((l) => l.includes(src));
    if (!/^\/pages\//.test(src)) report.error(file, startLine + at, `картинка ${src}: можно брать только из папки static/pages/ (адрес /pages/…)`);
    else if (!exists(path.join(root, 'static', src))) report.error(file, startLine + at, `картинки ${src} нет — положите файл в static${src}`);
  }
  lines.forEach((l, i) => {
    if (/<\s*[a-z!/]/i.test(l)) report.warn(file, startLine + i, 'HTML в простых страницах не работает и покажется как текст');
  });
}

function keyLine(source, key) {
  const i = source.split('\n').findIndex((l) => l.trim().startsWith(`${key}:`));
  return i === -1 ? undefined : i + 1;
}
