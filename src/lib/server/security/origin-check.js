// Origin check: POST / PUT / PATCH / DELETE are accepted only from our own site (spec 4.1).
import { originCheckExceptions } from '#config/security.js';

const UNSAFE = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * @param {Request} request
 * @param {URL} url request URL (event.url)
 * @param {string[]} [extraOrigins] other origins of this same site (e.g. PUBLIC_SITE_URL)
 * @returns {boolean} true — the request may pass
 */
export function isOriginAllowed(request, url, extraOrigins = []) {
  if (!UNSAFE.has(request.method)) return true;
  if (originCheckExceptions.some((re) => re.test(url.pathname))) return true;
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const allowed = new Set([url.origin, ...extraOrigins.filter(Boolean).map(toOrigin)]);
  return allowed.has(origin);
}

function toOrigin(value) {
  try {
    return new URL(value).origin;
  } catch {
    return '';
  }
}
