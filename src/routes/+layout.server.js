// Root data for every page: language and links from simple pages.
import { pageLinks } from '#lib/server/content/pages.js';

/** @type {import('./$types').LayoutServerLoad} */
export function load({ locals }) {
  return { lang: locals.lang, pageLinks: pageLinks(locals.lang) };
}
