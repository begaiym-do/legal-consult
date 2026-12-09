// The site sets no cookies outside config/cookies.js (spec 4.2).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { cookieRegistry, findCookie, needsConsentChoice } from '#config/cookies.js';
import { setCookie } from '#lib/server/cookies.js';

function sourceFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return sourceFiles(full);
    return /\.(js|svelte)$/.test(e.name) ? [full] : [];
  });
}

describe('cookie registry', () => {
  it('describes every cookie in Russian and Kyrgyz with purpose, duration and category', () => {
    for (const c of cookieRegistry) {
      expect(c.purpose.ru).toBeTruthy();
      expect(c.purpose.ky).toBeTruthy();
      expect(c.duration.ru).toBeTruthy();
      expect(['necessary', 'analytics']).toContain(c.category);
      expect(c.maxAgeSeconds).toBeGreaterThan(0);
      expect(c.secure).toBe(true);
      expect(c.sameSite).toBe('lax');
    }
  });

  it('keeps login cookies httpOnly and Secure', () => {
    expect(findCookie('__Host-pz_session')).toMatchObject({ httpOnly: true, secure: true, path: '/' });
    expect(findCookie('sb-abcdef-auth-token')).toMatchObject({ httpOnly: true, secure: true });
    expect(findCookie('sb-abcdef-auth-token.1')).not.toBeNull();
  });

  it('has only necessary cookies today, so the notice is a plain notice', () => {
    expect(needsConsentChoice()).toBe(false);
  });

  it('refuses to set a cookie that is not registered', () => {
    const jar = { set: () => {}, delete: () => {} };
    expect(() => setCookie(jar, 'tracking_id', 'x')).toThrow(/not in src\/config\/cookies\.js/);
  });

  it('sets registered cookies with the registry options', () => {
    const calls = [];
    const jar = { set: (...args) => calls.push(args) };
    setCookie(jar, 'pz_lang', 'ky');
    expect(calls[0]).toEqual(['pz_lang', 'ky', { path: '/', httpOnly: false, secure: true, sameSite: 'lax', maxAge: 365 * 24 * 60 * 60 }]);
  });

  it('sets cookies only through server/cookies.js', () => {
    const allowed = path.resolve('src/lib/server/cookies.js');
    const offenders = sourceFiles(path.resolve('src')).filter((file) => {
      if (file === allowed) return false;
      const text = fs.readFileSync(file, 'utf8');
      return /cookies\.(set|delete)\(|document\.cookie|['"]set-cookie['"]/i.test(text);
    });
    expect(offenders).toEqual([]);
  });
});
