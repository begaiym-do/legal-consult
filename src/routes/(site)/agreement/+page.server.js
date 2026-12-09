// Paid consultation agreement — the latest version from content/legal/ (spec 3.1, 5.5).
import { error } from '@sveltejs/kit';
import { getLegal } from '#lib/server/content/legal.js';

/** @type {import('./$types').PageServerLoad} */
export function load({ locals }) {
  const doc = getLegal('agreement', locals.lang);
  if (!doc) error(404, 'Not found');
  return { version: doc.version, parts: doc.parts, fallback: doc.fallback };
}
