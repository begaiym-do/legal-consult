// Who may open /dev/components: local development and Vercel previews, never the live site.

/** @param {boolean} isDev @param {string | undefined} vercelEnv */
export function showcaseAllowed(isDev, vercelEnv) {
  return isDev || (vercelEnv !== undefined && vercelEnv !== 'production');
}
