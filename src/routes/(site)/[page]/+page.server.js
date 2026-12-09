// Simple page from content/pages/ (spec 5.5). Draft or missing page → 404.
import { error } from '@sveltejs/kit';
import { getPage, renderPage } from '#lib/server/content/pages.js';

/** @type {import('./$types').PageServerLoad} */
export function load({ params, locals }) {
  const page = getPage(params.page, locals.lang);
  if (!page) error(404, 'Not found');
  return {
    title: page.title,
    description: page.description,
    cta: page.cta,
    fallback: page.fallback,
    parts: renderPage(page, page.fallback ? 'ru' : locals.lang)
  };
}
