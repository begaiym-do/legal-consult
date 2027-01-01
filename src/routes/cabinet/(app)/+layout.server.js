// Cabinet pages (after the code): the hooks already checked AAL2. Name for the header comes from config/site.js.
import site from '#config/site.js';
import { initials } from '#lib/logic/format.js';
import { pendingCount } from '#lib/server/db/payments.js';

/** @type {import('./$types').LayoutServerLoad} */
export async function load({ locals, depends }) {
  depends('cabinet:payments');
  const name = site.lawyerName[locals.lang] ?? site.lawyerName.ru;
  // the badge next to «Платежи»; without a database the header shows none
  const pendingPayments = locals.supabase ? await pendingCount(locals.supabase).catch(() => 0) : 0;
  return { lawyerName: name, lawyerInitials: initials(name), pendingPayments };
}
