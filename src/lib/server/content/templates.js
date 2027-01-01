// Document templates for the AI draft (spec 3.12): content/templates/<lang>/<id>.md, edited by hand (5.5).
// Only the Russian ones are used: documents are written in Russian.
import { parseFrontMatter } from '#lib/logic/front-matter.js';

const files = import.meta.glob('/content/templates/ru/*.md', { query: '?raw', import: 'default', eager: true });

/** @type {Array<{ id: string, title: string, body: string }>} */
const templates = [];
for (const [path, source] of Object.entries(files)) {
  const id = path.match(/\/([a-z0-9-]{1,40})\.md$/)?.[1];
  if (!id) continue;
  const { data, body } = parseFrontMatter(/** @type {string} */ (source));
  // the hint for the person who edits the file is not part of the template
  templates.push({ id, title: String(data.title ?? id), body: body.replace(/<!--[\s\S]*?-->/g, '').trim() });
}
templates.sort((a, b) => a.title.localeCompare(b.title, 'ru'));

/** All templates: id, title and text. */
export function listTemplates() {
  return templates;
}

/** @param {unknown} id */
export function getTemplate(id) {
  return templates.find((t) => t.id === id) ?? null;
}
