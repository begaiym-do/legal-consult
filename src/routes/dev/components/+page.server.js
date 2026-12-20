// The showcase is for development and Vercel previews only; on the live site it does not exist.
import { error } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { VERCEL_ENV } from '$app/env/private';
import { showcaseAllowed } from '#lib/server/dev/showcase.js';

export function load({ setHeaders }) {
  if (!showcaseAllowed(dev, VERCEL_ENV)) error(404);
  setHeaders({ 'x-robots-tag': 'noindex, nofollow' });
  return {};
}
