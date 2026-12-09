// Simple pages: front matter, safe markdown (no HTML or scripts run), blocks, substitutions (spec 5.5, 5.6).
import { describe, expect, it } from 'vitest';
import { parseFrontMatter } from '#lib/logic/front-matter.js';
import { renderMarkdown, blockNames } from '#lib/features/pages/markdown.js';
import { substitute } from '#lib/i18n/substitute.js';
import { translate } from '#lib/i18n/translate.js';
import { getPage, pageLinks } from '#lib/server/content/pages.js';
import business from '#config/business.js';

describe('front matter', () => {
  it('reads values with types and ignores comments', () => {
    const { data, error } = parseFrontMatter('---\ntitle: FAQ   # comment\nmenu: true\norder: 3\ndescription: "a # b"\n---\nBody');
    expect(error).toBeNull();
    expect(data).toEqual({ title: 'FAQ', menu: true, order: 3, description: 'a # b' });
  });

  it('reports a missing header', () => {
    expect(parseFrontMatter('no header').error?.message).toBe('NO_FRONT_MATTER');
  });
});

describe('markdown', () => {
  const html = (src) => renderMarkdown(src).filter((p) => p.type === 'html').map((p) => p.html).join('');

  it('renders headings, lists, bold and links', () => {
    expect(html('## Title\n\n- one\n- **two**\n\n[link](/book)')).toBe(
      '<h2>Title</h2><ul><li>one</li><li><strong>two</strong></li></ul><p><a href="/book">link</a></p>'
    );
  });

  it('never runs HTML or scripts from the file', () => {
    const out = html('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[x](javascript:alert(1))');
    expect(out).not.toMatch(/<script|<img|href="javascript/i);
    expect(out).toContain('&lt;script&gt;');
  });

  it('allows images only from /pages/', () => {
    expect(html('![a](/pages/photo.jpg)')).toContain('<img src="/pages/photo.jpg"');
    expect(html('![a](https://evil.example/x.png)')).not.toContain('<img');
  });

  it('turns [[block:name]] lines into blocks', () => {
    const parts = renderMarkdown('Intro\n\n[[block:how-it-works]]\n\nOutro');
    expect(parts.map((p) => p.type)).toEqual(['html', 'block', 'html']);
    expect(blockNames('a\n[[block:price]]\n')).toEqual(['price']);
  });
});

describe('one source for numbers and texts', () => {
  it('substitutes the price from config/business.js', () => {
    expect(substitute('{price} {currency}', 'ru')).toBe(`${business.pricePerMinute} ${business.currency}`);
    expect(substitute('{unknown}', 'ru')).toBe('{unknown}');
  });

  it('falls back to Russian for TODO-KY labels', () => {
    expect(translate('ky', 'cta.book')).toBe(translate('ru', 'cta.book'));
    expect(translate('ky', 'lang.ky')).toBe('КЫР');
  });
});

describe('content pages', () => {
  it('shows the test page /about and hides drafts', () => {
    expect(getPage('about', 'ru')?.title).toBeTruthy();
    expect(getPage('faq', 'ru')).toBeNull();
    expect(getPage('nope', 'ru')).toBeNull();
  });

  it('shows Russian with a note when there is no Kyrgyz file', () => {
    expect(getPage('about', 'ky')?.fallback).toBe(true);
  });

  it('adds menu pages to the menu and skips drafts', () => {
    const { menu } = pageLinks('ru');
    expect(menu.map((m) => m.href)).toContain('/about');
    expect(menu.map((m) => m.href)).not.toContain('/faq');
  });
});
