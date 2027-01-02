// The web app manifest (stage 14): name and colours from the one sources (config/site.js, styles/tokens.css).
import site from '#config/site.js';
import { tokenColor } from './colors.js';

/** @param {string} css tokens.css @param {'ru' | 'ky'} lang */
export function buildManifest(css, lang = 'ru') {
  const name = site.name[lang] || site.name.ru;
  return {
    name: `${name} — ${site.tagline[lang] || site.tagline.ru}`,
    short_name: name,
    lang,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: tokenColor(css, 'bk-bg'),
    theme_color: tokenColor(css, 'bk-primary'),
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  };
}
