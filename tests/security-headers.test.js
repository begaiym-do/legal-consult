// Security headers and CSP come from config/security.js (spec 4.3); Origin check (spec 4.1).
import { describe, expect, it } from 'vitest';
import { cspDirectives, externalOrigins } from '#config/security.js';
import { securityHeaders, permissionsPolicy } from '#lib/server/security/headers.js';
import { isOriginAllowed } from '#lib/server/security/origin-check.js';

describe('security headers', () => {
  it('sets HSTS, nosniff and referrer policy everywhere', () => {
    const h = securityHeaders('/');
    expect(h['Strict-Transport-Security']).toBe('max-age=31536000; includeSubDomains');
    expect(h['X-Content-Type-Options']).toBe('nosniff');
    expect(h['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
  });

  it('allows camera and microphone only in the room', () => {
    expect(permissionsPolicy('/')).toContain('camera=()');
    expect(permissionsPolicy('/book')).toContain('microphone=()');
    expect(permissionsPolicy('/room/abc')).toMatch(/camera=\(self /);
    expect(permissionsPolicy('/cabinet/consultations/1/room')).toMatch(/microphone=\(self /);
    for (const path of ['/', '/room/abc']) {
      expect(permissionsPolicy(path)).toContain('geolocation=()');
      expect(permissionsPolicy(path)).toContain('payment=()');
    }
  });

  it('forbids caching of private pages', () => {
    for (const path of ['/cabinet', '/cabinet/payments', '/account', '/pay/1', '/room/abc']) {
      expect(securityHeaders(path)['Cache-Control']).toBe('no-store');
    }
    expect(securityHeaders('/about')['Cache-Control']).toBeUndefined();
  });
});

describe('content security policy', () => {
  it('forbids embedding the site and plugins', () => {
    expect(cspDirectives['frame-ancestors']).toEqual(['none']);
    expect(cspDirectives['object-src']).toEqual(['none']);
    expect(cspDirectives['default-src']).toEqual(['self']);
  });

  it('builds every external origin from config/security.js', () => {
    const listed = new Set(Object.values(externalOrigins).flat());
    for (const [name, values] of Object.entries(cspDirectives)) {
      if (!Array.isArray(values)) continue;
      for (const v of values) {
        if (/^https?:|^wss:/.test(v)) expect(listed, `${name}: ${v}`).toContain(v);
      }
    }
  });

  it('lets in video, Google Docs and fonts', () => {
    expect(cspDirectives['frame-src']).toEqual(expect.arrayContaining(['https://*.daily.co', 'https://*.whereby.com', 'https://docs.google.com']));
    // Daily loads its call program from c.dailywebrtc.net as a script (avoidEval), so no 'unsafe-eval'
    expect(cspDirectives['script-src']).toEqual(expect.arrayContaining(['https://*.daily.co', 'https://*.dailywebrtc.net']));
    expect(cspDirectives['script-src']).not.toContain('unsafe-eval');
    expect(cspDirectives['connect-src']).toEqual(expect.arrayContaining(['wss://*.dailywebrtc.net', 'wss://*.daily.co']));
    expect(cspDirectives['font-src']).toContain('https://fonts.gstatic.com');
    expect(cspDirectives['style-src']).toContain('https://fonts.googleapis.com');
  });

  it('never allows unsafe-inline or unsafe-eval scripts', () => {
    expect(cspDirectives['script-src']).not.toContain('unsafe-inline');
    expect(cspDirectives['script-src']).not.toContain('unsafe-eval');
  });
});

describe('origin check', () => {
  const url = new URL('https://site.example/api/lang');
  const req = (method, origin) => new Request(url, { method, headers: origin ? { origin } : {} });

  it('lets through safe methods and same-site posts', () => {
    expect(isOriginAllowed(req('GET'), url)).toBe(true);
    expect(isOriginAllowed(req('POST', 'https://site.example'), url)).toBe(true);
    expect(isOriginAllowed(req('POST', 'https://my-domain.kg'), url, ['https://my-domain.kg/'])).toBe(true);
  });

  it('rejects posts from another site or without Origin', () => {
    expect(isOriginAllowed(req('POST', 'https://evil.example'), url)).toBe(false);
    expect(isOriginAllowed(req('DELETE', 'https://evil.example'), url)).toBe(false);
    expect(isOriginAllowed(req('POST'), url)).toBe(false);
  });
});
