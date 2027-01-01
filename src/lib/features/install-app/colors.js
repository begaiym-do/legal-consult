// Colours of the phone app (manifest, icons) are read from styles/tokens.css: one source (rule 2).

/** @param {string} css the text of tokens.css @param {string} name token name without -- */
export function tokenColor(css, name) {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,8})`));
  if (!m) throw new Error(`No colour token --${name}`);
  return m[1];
}
