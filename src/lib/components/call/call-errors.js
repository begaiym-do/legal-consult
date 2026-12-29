// Turns what the video service's browser part reports into one short line for the
// "code for the developer" (test call). Also notes what the site's protection (CSP) blocked
// while the call was starting: that is the usual reason a new video service does not start.

/** @param {unknown} e @returns {string} */
export function describeError(e) {
  if (e == null) return '';
  if (typeof e === 'string') return e;
  if (typeof e !== 'object') return String(e);
  const o = /** @type {Record<string, any>} */ (e);
  const words = [o.errorMsg, o.error, o.msg, o.type, o.message, o.name]
    .flatMap((w) => (w && typeof w === 'object' ? [w.type, w.msg, w.message] : [w]))
    .filter((w) => typeof w === 'string' && w);
  if (words.length) return [...new Set(words)].join(': ');
  try {
    return JSON.stringify(e);
  } catch {
    return 'error';
  }
}

/** Starts listening for CSP blocks; call the result to stop and get what was blocked. */
export function watchBlocked() {
  if (typeof document === 'undefined') return () => '';
  /** @type {Set<string>} */
  const seen = new Set();
  /** @param {SecurityPolicyViolationEvent} e */
  const note = (e) => seen.add(`${e.effectiveDirective} ${e.blockedURI}`);
  document.addEventListener('securitypolicyviolation', note);
  return () => {
    document.removeEventListener('securitypolicyviolation', note);
    return [...seen].slice(0, 4).join(', ');
  };
}

/**
 * Daily's «camera-error» → what to tell a person: 'blocked' (no permission), 'busy' (another program or tab
 * uses it), 'missing' (no camera or microphone) or 'other'. The service's own words go to «Код для программиста».
 * @param {any} e the camera-error event
 * @returns {{ kind: 'blocked' | 'busy' | 'missing' | 'other', detail: string }}
 */
export function describeMediaError(e) {
  const type = String(e?.error?.type ?? '');
  const kind = type === 'permissions' ? 'blocked'
    : type.endsWith('in-use') ? 'busy'
      : type === 'not-found' ? 'missing' : 'other';
  const said = describeError(e?.error ?? e?.errorMsg ?? e);
  return { kind, detail: `media ${type || 'unknown'}${said && said !== type ? ` ${said}` : ''}`.slice(0, 200) };
}

/**
 * A local track Daily marks «blocked» → the same kinds as describeMediaError, or ''.
 * @param {any} tracks participants().local.tracks
 * @param {boolean} audioOnly the camera is not wanted
 */
export function mediaBlocked(tracks, audioOnly) {
  const parts = audioOnly ? [tracks?.audio] : [tracks?.video, tracks?.audio];
  const b = parts.find((t) => t?.state === 'blocked')?.blocked;
  if (!b) return '';
  return b.byPermissions ? 'blocked' : b.byDeviceInUse ? 'busy' : b.byDeviceMissing ? 'missing' : 'other';
}
