// Cabinet pages (after the code): the hooks already checked AAL2. Name for the header comes from config/site.js.
import site from '#config/site.js';
import { initials } from '#lib/logic/format.js';

/** @type {import('./$types').LayoutServerLoad} */
export function load({ locals }) {
  const name = site.lawyerName[locals.lang] ?? site.lawyerName.ru;
  return { lawyerName: name, lawyerInitials: initials(name) };
}
