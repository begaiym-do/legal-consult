// Where the client returns after logging in. Only pages of the site that need a login, never another host.
const ALLOWED = [/^\/pay\/[0-9a-f-]{36}$/];

/** @param {string | null | undefined} value @returns {string | null} */
export function safeReturn(value) {
  const path = String(value ?? '');
  return ALLOWED.some((re) => re.test(path)) ? path : null;
}

/** Login page address that brings the client back here. */
export const loginFor = (path) => `/login?next=${encodeURIComponent(path)}`;
