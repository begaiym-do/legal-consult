// Legal texts from content/legal/<lang>/<name>.v<number>.md. Changed only via Claude Code (spec 5.5).
// A new version = a new file; the version number is stored in the database next to the client's signature.
import { parseFrontMatter } from '#lib/logic/front-matter.js';
import { renderMarkdown } from '#lib/features/pages/markdown.js';

const files = import.meta.glob('/content/legal/**/*.md', { query: '?raw', import: 'default', eager: true });

/** @type {Array<{ lang: string, name: string, version: number, title: string, status: string, body: string }>} */
const docs = [];
for (const [path, source] of Object.entries(files)) {
  const match = path.match(/\/content\/legal\/(ru|ky)\/(.+)\.v(\d+)\.md$/);
  if (!match) continue;
  const { data, body } = parseFrontMatter(/** @type {string} */ (source));
  docs.push({
    lang: match[1],
    name: match[2],
    version: Number(match[3]),
    title: String(data.title ?? ''),
    status: String(data.status ?? ''),
    body
  });
}

/**
 * Latest version of a document (e.g. 'agreement', 'privacy', 'consents/ai-text').
 * No Kyrgyz version — Russian is shown (legal texts are never machine-translated).
 */
export function getLegal(name, lang) {
  const pick = (l) => docs.filter((d) => d.name === name && d.lang === l).sort((a, b) => b.version - a.version)[0];
  const doc = pick(lang) ?? pick('ru');
  if (!doc) return null;
  return { ...doc, fallback: doc.lang !== lang, parts: renderMarkdown(doc.body) };
}
