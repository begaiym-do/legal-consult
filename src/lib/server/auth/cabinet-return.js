// Where the lawyer returns after logging in: the cabinet page she opened (for example the receipt from the
// letter, /cabinet/payments?p=…&confirm=1). Only cabinet pages of this site, never another host and never
// the login pages themselves. The address travels in «?next=» through the login steps.
import { isPublicCabinetPath } from './lawyer-auth.js';

const SHAPE = /^\/cabinet(?:\/[A-Za-z0-9_-]+)*\/?(?:\?[A-Za-z0-9_=&%.-]*)?$/;
const MAX = 300;

/** @param {string | null | undefined} value @returns {string | null} */
export function safeCabinetReturn(value) {
  const path = String(value ?? '');
  if (!path || path.length > MAX || !SHAPE.test(path)) return null;
  if (isPublicCabinetPath(path.split('?')[0])) return null;
  return path === '/cabinet' ? null : path;
}

/**
 * A login step address that keeps «remember this device» and the return page.
 * @param {string} step e.g. /cabinet/login/verify
 * @param {{ keep?: boolean, next?: string | null }} o
 */
export function stepUrl(step, { keep = false, next = null } = {}) {
  const q = new URLSearchParams();
  if (keep) q.set('keep', '1');
  const back = safeCabinetReturn(next);
  if (back) q.set('next', back);
  const s = q.toString();
  return s ? `${step}?${s}` : step;
}

/** After the last login step: the return page or the cabinet. */
export const afterLogin = (url) => safeCabinetReturn(url.searchParams.get('next')) ?? '/cabinet';
