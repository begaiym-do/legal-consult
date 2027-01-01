// The phone app (stage 14): the service worker is registered only while config/features.js has installApp: true.
// Switched off, a worker left from before is removed, so the site works exactly as without it.
import features from '#config/features.js';

/** @param {boolean} [dev] */
export async function setupServiceWorker(dev = false, on = features.installApp) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return 'none';
  if (on) {
    await navigator.serviceWorker.register('/service-worker.js', { type: dev ? 'module' : 'classic' });
    return 'registered';
  }
  const old = await navigator.serviceWorker.getRegistrations();
  await Promise.all(old.map((r) => r.unregister()));
  return old.length ? 'removed' : 'none';
}
