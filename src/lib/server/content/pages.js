// Simple pages from content/pages/<lang>/<slug>.md (spec 5.5).
import { parseFrontMatter } from '#lib/logic/front-matter.js';
import { RESERVED_SLUGS, SLUG_PATTERN } from '#lib/logic/reserved-slugs.js';
import { substitute } from '#lib/i18n/substitute.js';
import { renderMarkdown } from '#lib/features/pages/markdown.js';

const files = import.meta.glob('/content/pages/*/*.md', { query: '?raw', import: 'default', eager: true });

/** @typedef {{ slug: string, lang: string, title: string, description: string, menu: boolean, order: number, footer: boolean, cta: boolean, draft: boolean, kyTodo: boolean, body: string }} Page */

/** @type {Record<string, Record<string, Page>>} */
const pages = { ru: {}, ky: {} };

for (const [path, source] of Object.entries(files)) {
  const match = path.match(/\/content\/pages\/(ru|ky)\/([^/]+)\.md$/);
  if (!match) continue;
  const [, lang, slug] = match;
  if (!SLUG_PATTERN.test(slug) || RESERVED_SLUGS.includes(slug)) continue;
  const { data, body, error } = parseFrontMatter(/** @type {string} */ (source));
  if (error || !data.title || !data.description) continue;
  pages[lang][slug] = {
    slug,
    lang,
    title: String(data.title),
    description: String(data.description),
    menu: data.menu === true,
    order: typeof data.order === 'number' ? data.order : 100,
    footer: data.footer === true,
    cta: data.cta === true,
    draft: data.draft === true,
    kyTodo: data.ky === 'todo',
    body
  };
}

/**
 * Page to show in language lang. No Kyrgyz file (or ky: todo) — the Russian one, flagged as fallback.
 * @returns {null | (Page & { fallback: boolean })}
 */
export function getPage(slug, lang) {
  const ru = pages.ru[slug];
  if (!ru || ru.draft) return null;
  const local = lang === 'ru' ? null : pages[lang]?.[slug];
  if (local && !local.draft && !local.kyTodo) return { ...local, fallback: false };
  return { ...ru, fallback: lang !== 'ru' };
}

/** Page ready to render: HTML parts and blocks. */
export function renderPage(page, lang) {
  return renderMarkdown(substitute(page.body, lang));
}

/** Menu and footer links from simple pages. */
export function pageLinks(lang) {
  const list = Object.values(pages.ru)
    .filter((p) => !p.draft)
    .map((p) => getPage(p.slug, lang))
    .filter((p) => p !== null);
  return {
    menu: list.filter((p) => p.menu).map((p) => ({ title: p.title, href: `/${p.slug}`, order: p.order })),
    footer: list.filter((p) => p.footer).map((p) => ({ title: p.title, href: `/${p.slug}`, order: p.order }))
  };
}
