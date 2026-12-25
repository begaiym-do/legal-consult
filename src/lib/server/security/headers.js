// Security headers for every response (spec 4.3). CSP itself is set by SvelteKit (vite.config.js).
import { externalOrigins, mediaPaths, noStorePaths } from '#config/security.js';

const BLOCKED_EVERYWHERE = ['geolocation=()', 'payment=()', 'usb=()', 'interest-cohort=()'];

/** Permissions-Policy: camera, microphone and screen sharing only on room pages. */
export function permissionsPolicy(pathname) {
  const media = mediaPaths.some((re) => re.test(pathname));
  const allow = media
    ? `(self ${[...externalOrigins.daily, ...externalOrigins.whereby]
        .filter((u) => u.startsWith('https'))
        .map((u) => `"${u}"`)
        .join(' ')})`
    : '()';
  return [`camera=${allow}`, `microphone=${allow}`, `display-capture=${allow}`, ...BLOCKED_EVERYWHERE].join(', ');
}

/** All security headers for the given pathname. */
export function securityHeaders(pathname) {
  /** @type {Record<string, string>} */
  const headers = {
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': permissionsPolicy(pathname)
  };
  if (noStorePaths.some((re) => re.test(pathname))) {
    headers['Cache-Control'] = 'no-store';
  }
  return headers;
}
