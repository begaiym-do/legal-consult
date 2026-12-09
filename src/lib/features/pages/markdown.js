// Markdown of simple pages → safe HTML. Any HTML in the file is shown as plain text (sanitised).
// Allowed: ## and ### headings, paragraphs, lists, **bold**, [links](url), ![images](/pages/file.png),
// [[block:name]] on its own line — a shared site block.

const BLOCK_LINE = /^\[\[block:([a-z0-9-]+)\]\]$/;

/**
 * @param {string} source page text (after substitutions)
 * @returns {Array<{ type: 'html', html: string } | { type: 'block', name: string }>}
 */
export function renderMarkdown(source) {
  /** @type {Array<{ type: 'html', html: string } | { type: 'block', name: string }>} */
  const parts = [];
  let html = '';
  const flush = () => {
    if (html) parts.push({ type: 'html', html });
    html = '';
  };

  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }
    const block = line.match(BLOCK_LINE);
    if (block) {
      flush();
      parts.push({ type: 'block', name: block[1] });
      i++;
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const level = Math.max(2, heading[1].length);
      html += `<h${level}>${inline(heading[2])}</h${level}>`;
      i++;
      continue;
    }
    if (/^[-*]\s+/.test(line) || /^\d+[.)]\s+/.test(line)) {
      const ordered = /^\d/.test(line);
      const itemRe = ordered ? /^\d+[.)]\s+(.*)$/ : /^[-*]\s+(.*)$/;
      const items = [];
      while (i < lines.length && itemRe.test(lines[i].trim())) {
        items.push(`<li>${inline(lines[i].trim().match(itemRe)[1])}</li>`);
        i++;
      }
      const tag = ordered ? 'ol' : 'ul';
      html += `<${tag}>${items.join('')}</${tag}>`;
      continue;
    }
    const paragraph = [];
    while (i < lines.length) {
      const next = lines[i].trim();
      if (!next || BLOCK_LINE.test(next) || /^#{1,3}\s/.test(next) || /^[-*]\s+/.test(next) || /^\d+[.)]\s+/.test(next)) break;
      paragraph.push(inline(next));
      i++;
    }
    html += `<p>${paragraph.join('<br>')}</p>`;
  }
  flush();
  return parts;
}

/** Image links on the page (to check that the files exist). */
export function imageLinks(source) {
  return [...source.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)].map((m) => m[1]);
}

/** Names of [[block:…]] blocks on the page. */
export function blockNames(source) {
  return source
    .split('\n')
    .map((line) => line.trim().match(BLOCK_LINE)?.[1])
    .filter(Boolean);
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function safeHref(url) {
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  if (/^\/(?!\/)/.test(url) || url.startsWith('#')) return url;
  return null;
}

function inline(text) {
  let out = escapeHtml(text);
  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (whole, alt, src) =>
    /^\/pages\/[\w./-]+$/.test(src) && !src.includes('..') ? `<img src="${src}" alt="${alt}" loading="lazy">` : whole
  );
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, label, url) => {
    const href = safeHref(url.replace(/&amp;/g, '&'));
    if (!href) return label;
    const external = /^https?:/i.test(href);
    return `<a href="${escapeHtml(href)}"${external ? ' rel="noopener noreferrer" target="_blank"' : ''}>${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return out;
}
