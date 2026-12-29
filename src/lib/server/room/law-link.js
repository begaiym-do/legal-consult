// Law cards in the room (spec 3.2, 3.11): only links to the Ministry of Justice database
// (cbd.minjust.gov.kg). The title is read from the act's page; if that fails, the card shows a plain name.
import { externalLinks } from '#config/security.js';

const HOST = new URL(externalLinks.minjust).host;
const MAX_URL = 500;
const MAX_TITLE = 300;
const MAX_BYTES = 200_000;
const TIMEOUT_MS = 4000;

/**
 * A pasted link → clean https address on cbd.minjust.gov.kg, or null.
 * «cbd.minjust.gov.kg/202004» without https:// is accepted too.
 * @param {unknown} input
 */
export function parseLawUrl(input) {
  const raw = String(input ?? '').trim();
  if (!raw || raw.length > MAX_URL) return null;
  let url;
  try {
    url = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.host !== HOST || url.username || url.password) return null;
  url.hash = '';
  return url.toString();
}

/** Plain text of an HTML <title>: no tags, entities decoded, spaces collapsed, cut to the limit. */
export function titleFromHtml(html) {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(String(html ?? ''));
  if (!m) return '';
  const text = m[1]
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/[\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.slice(0, MAX_TITLE);
}

/**
 * Title of the act, or '' when the page cannot be read. Never throws. Redirects are not followed,
 * so the server never fetches anything but cbd.minjust.gov.kg.
 * @param {string} url already checked by parseLawUrl
 */
export async function lawTitle(url, fetcher = fetch) {
  if (!parseLawUrl(url)) return '';
  try {
    const res = await fetcher(url, { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('html')) return '';
    const text = await res.text();
    return titleFromHtml(text.slice(0, MAX_BYTES));
  } catch {
    return '';
  }
}
