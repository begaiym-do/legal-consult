// Root data for every page: language, links from simple pages, whether a client is signed in (header button).
import { pageLinks } from '#lib/server/content/pages.js';

/** @type {import('./$types').LayoutServerLoad} */
export function load({ locals }) {
  return { lang: locals.lang, pageLinks: pageLinks(locals.lang), signedIn: locals.client?.kind === 'account' };
}
