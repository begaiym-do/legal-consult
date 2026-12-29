// Google Document inside the room (spec 3.9): the editor without Google's own menus (rm=minimal).
// Only docs.google.com links; anything else gives null and the room shows no frame.

/** @param {string | null | undefined} link */
export function docEmbedUrl(link) {
  let url;
  try {
    url = new URL(String(link ?? ''));
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.host !== 'docs.google.com') return null;
  const m = /^\/(document|spreadsheets|presentation)\/d\/([\w-]+)/.exec(url.pathname);
  if (!m) return null;
  return `https://docs.google.com/${m[1]}/d/${m[2]}/edit?rm=minimal`;
}
