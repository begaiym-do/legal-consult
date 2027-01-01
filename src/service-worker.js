// Service worker of the phone app (stage 14). Registered only while config/features.js has installApp: true
// (features/install-app/register.js). Keeps only the site's own files (scripts, styles, icons, pictures) and the
// «Нет интернета» page; pages with people's data (cabinet, room, payment, account) and /api are never stored.
/// <reference types="@sveltejs/kit" />
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />
import { immutable, assets } from '$app/manifest';
import { version } from '$app/env';

const sw = /** @type {ServiceWorkerGlobalScope} */ (/** @type {unknown} */ (self));
const CACHE = `pz-${version}`;
const OFFLINE = '/offline';
const ASSETS = [...immutable, ...assets].map((f) => f.path).filter((p) => !p.endsWith('.gitkeep'));
const OWN = new Set(ASSETS);

sw.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS);
    await cache.add(new Request(OFFLINE, { credentials: 'same-origin' }));
    await sw.skipWaiting();
  })());
});

sw.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await sw.clients.claim();
  })());
});

sw.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== sw.location.origin) return;
  if (OWN.has(url.pathname)) {
    event.respondWith(caches.match(url.pathname).then((hit) => hit ?? fetch(req)));
    return;
  }
  // pages always come from the network; only without it the «Нет интернета» page is shown
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(async () => (await caches.match(OFFLINE)) ?? Response.error()));
  }
});
