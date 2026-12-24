import { describe, expect, it } from 'vitest';
import { docEmbedUrl } from '../src/lib/logic/doc-embed.js';
import { lawTitle, parseLawUrl, titleFromHtml } from '../src/lib/server/room/law-link.js';

describe('document in the room', () => {
  it('opens the Google editor without menus', () => {
    expect(docEmbedUrl('https://docs.google.com/document/d/1AbC-d_9/edit?usp=sharing'))
      .toBe('https://docs.google.com/document/d/1AbC-d_9/edit?rm=minimal');
  });
  it('refuses other sites and broken links', () => {
    expect(docEmbedUrl('https://evil.example/document/d/1/edit')).toBeNull();
    expect(docEmbedUrl('http://docs.google.com/document/d/1/edit')).toBeNull();
    expect(docEmbedUrl('javascript:alert(1)')).toBeNull();
    expect(docEmbedUrl(null)).toBeNull();
  });
});

describe('law links (check 28)', () => {
  it('accepts only cbd.minjust.gov.kg, with or without https://', () => {
    expect(parseLawUrl('cbd.minjust.gov.kg/202004')).toBe('https://cbd.minjust.gov.kg/202004');
    expect(parseLawUrl('https://cbd.minjust.gov.kg/act/view/ru-ru/111#top')).toBe('https://cbd.minjust.gov.kg/act/view/ru-ru/111');
    expect(parseLawUrl('http://cbd.minjust.gov.kg/1')).toBeNull();
    expect(parseLawUrl('https://cbd.minjust.gov.kg.evil.com/1')).toBeNull();
    expect(parseLawUrl('https://user@cbd.minjust.gov.kg/1')).toBeNull();
    expect(parseLawUrl('https://example.com/?cbd.minjust.gov.kg')).toBeNull();
    expect(parseLawUrl('')).toBeNull();
  });
  it('reads a plain title from the page', () => {
    expect(titleFromHtml('<html><title> Закон КР &laquo;О порядке&raquo;\n<b>x</b></title>')).toBe('Закон КР «О порядке» x');
    expect(titleFromHtml('<p>no title</p>')).toBe('');
  });
  it('never throws and never follows the page elsewhere', async () => {
    let opts;
    const ok = async (_u, o) => { opts = o; return new Response('<title>Конституция</title>', { headers: { 'content-type': 'text/html' } }); };
    expect(await lawTitle('https://cbd.minjust.gov.kg/1', ok)).toBe('Конституция');
    expect(opts.redirect).toBe('manual');
    expect(await lawTitle('https://cbd.minjust.gov.kg/1', async () => { throw new Error('down'); })).toBe('');
    expect(await lawTitle('https://example.com/1', ok)).toBe('');
  });
});
