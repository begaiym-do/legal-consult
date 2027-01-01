// Stage 14: the phone app is off by default; off → no manifest, no offline page, an old worker is removed.
// On: name and colours come from the one sources, and the worker never stores pages with people's data.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import features from '#config/features.js';
import site from '#config/site.js';

const { buildManifest } = await import('#lib/features/install-app/manifest.js');
const { setupServiceWorker } = await import('#lib/features/install-app/register.js');
const css = readFileSync('src/styles/tokens.css', 'utf8');

describe('the phone app', () => {
  it('is off by default', () => {
    expect(features.installApp).toBe(false);
  });

  it('off: the manifest and the offline page answer 404', async () => {
    const { GET } = await import('../src/routes/manifest.webmanifest/+server.js');
    expect(() => GET(/** @type {any} */ ({ locals: { lang: 'ru' } }))).toThrow(expect.objectContaining({ status: 404 }));
    const { load } = await import('../src/routes/(site)/offline/+page.server.js');
    expect(() => load()).toThrow(expect.objectContaining({ status: 404 }));
  });

  it('off: a worker left from before is removed; on: it is registered', async () => {
    const unregister = vi.fn(async () => true);
    const register = vi.fn(async () => ({}));
    vi.stubGlobal('navigator', { serviceWorker: { register, getRegistrations: async () => [{ unregister }] } });
    expect(await setupServiceWorker(false, false)).toBe('removed');
    expect(unregister).toHaveBeenCalled();
    expect(register).not.toHaveBeenCalled();
    expect(await setupServiceWorker(false, true)).toBe('registered');
    expect(register).toHaveBeenCalledWith('/service-worker.js', { type: 'classic' });
    vi.unstubAllGlobals();
  });

  it('the manifest takes the name from config/site.js and the colours from tokens.css', () => {
    const m = buildManifest(css, 'ru');
    expect(m.short_name).toBe(site.name.ru);
    expect(m.background_color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(css).toContain(`--bk-bg: ${m.background_color}`);
    expect(m.icons.map((i) => i.src).every((src) => readFileSync(`static${src}`).length > 0)).toBe(true);
  });

  it('the worker keeps only the site files and the offline page, never answers for other requests', () => {
    const sw = readFileSync('src/service-worker.js', 'utf8');
    expect(sw).toMatch(/if \(req\.method !== 'GET'\) return;/);
    expect(sw).toMatch(/if \(url\.origin !== sw\.location\.origin\) return;/);
    // only cache.addAll(ASSETS) and the offline page are stored: no cache.put of responses
    expect(sw).not.toMatch(/cache\.put|\.put\(/);
  });
});
