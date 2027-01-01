// What law-hints sends (the lawyer's search words, without phones, e-mails, codes) and what it keeps:
// a card only with a link on cbd.minjust.gov.kg that the search really returned. No link — no card (spec 3.11).
import { redact } from '#lib/server/ai/redact.js';
import { parseLawUrl } from '#lib/server/room/law-link.js';
import passport from './feature.js';

export const MAX_QUERY = 200;

/** @param {unknown} input { query } */
export function buildRequest(input) {
  const query = String(/** @type {any} */ (input)?.query ?? '').trim().slice(0, MAX_QUERY);
  return query ? { userData: redact(`Что найти: ${query}`) } : null;
}

/**
 * @param {import('zod').infer<typeof import('./schema.js').responseSchema>} answer
 * @param {unknown} _input
 * @param {{ sources?: string[] }} [found] addresses the web search returned
 */
export function handleResponse(answer, _input, found = {}) {
  const sources = new Set((found.sources ?? []).map((u) => parseLawUrl(u)).filter(Boolean));
  const seen = new Set();
  const cards = [];
  for (const c of answer.cards) {
    const url = parseLawUrl(c.url);
    if (!url || !sources.has(url) || seen.has(url)) continue;
    seen.add(url);
    cards.push({ title: c.title.trim(), about: c.about.trim(), url });
  }
  return { cards: cards.slice(0, passport.limits.cards), keywords: answer.keywords.map((k) => k.trim()).filter(Boolean) };
}
