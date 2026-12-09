// The only place where the site sets and deletes cookies. Only cookies from config/cookies.js.
import { findCookie } from '#config/cookies.js';

/**
 * Set a registered cookie. An unregistered name throws.
 * @param {import('@sveltejs/kit').Cookies} cookies
 * @param {string} name
 * @param {string} value
 * @param {{ session?: boolean }} [options] session: true — until the browser is closed
 */
export function setCookie(cookies, name, value, options = {}) {
  const entry = requireEntry(name);
  cookies.set(name, value, {
    path: entry.path,
    httpOnly: entry.httpOnly,
    secure: entry.secure,
    sameSite: entry.sameSite,
    ...(options.session ? {} : { maxAge: entry.maxAgeSeconds })
  });
}

/** Delete a registered cookie. */
export function deleteCookie(cookies, name) {
  const entry = requireEntry(name);
  cookies.delete(name, { path: entry.path, secure: entry.secure });
}

function requireEntry(name) {
  const entry = findCookie(name);
  if (!entry) throw new Error(`Cookie "${name}" is not in src/config/cookies.js`);
  return entry;
}
