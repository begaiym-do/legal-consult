// The phone app's manifest (stage 14): only while the app is switched on (config/features.js).
import { error } from '@sveltejs/kit';
import features from '#config/features.js';
import { buildManifest } from '#lib/features/install-app/manifest.js';
import css from '../../styles/tokens.css?raw';

/** @type {import('./$types').RequestHandler} */
export function GET({ locals }) {
  if (!features.installApp) error(404);
  return new Response(JSON.stringify(buildManifest(css, locals.lang === 'ky' ? 'ky' : 'ru')), {
    headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=3600' }
  });
}
