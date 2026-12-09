// Privacy policy: the lawyer's text plus a cookies table built from config/cookies.js (spec 4.2).
import { cookieRegistry } from '#config/cookies.js';
import { getLegal } from '#lib/server/content/legal.js';

/** @type {import('./$types').PageServerLoad} */
export function load({ locals }) {
  const doc = getLegal('privacy', locals.lang);
  const pick = (text) => (text[locals.lang] && !text[locals.lang].startsWith('TODO-KY') ? text[locals.lang] : text.ru);
  return {
    doc: doc && { title: doc.title, status: doc.status, parts: doc.parts, fallback: doc.fallback },
    cookies: cookieRegistry.map((c) => ({
      name: c.name,
      category: c.category,
      purpose: pick(c.purpose),
      duration: pick(c.duration)
    }))
  };
}
