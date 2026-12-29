import { describe, expect, it } from 'vitest';
import { describeError } from '../src/lib/components/call/call-errors.js';

describe('describeError (code for the developer in the test call)', () => {
  it('reads the words out of a Daily error object instead of [object Object]', () => {
    expect(describeError({ errorMsg: 'Meeting has ended', error: { type: 'exp-room', msg: 'room expired' } }))
      .toBe('Meeting has ended: exp-room: room expired');
    expect(describeError({ errorMsg: { type: 'permissions', msg: 'denied' } })).toBe('permissions: denied');
  });

  it('keeps plain errors and strings, and never gives an empty line for an odd object', () => {
    expect(describeError(new TypeError('Failed to fetch'))).toBe('Failed to fetch: TypeError');
    expect(describeError('boom')).toBe('boom');
    expect(describeError({ code: 7 })).toBe('{"code":7}');
    expect(describeError(undefined)).toBe('');
  });
});

describe('camera and microphone problems', () => {
  it('names what to tell a person', async () => {
    const { describeMediaError } = await import('../src/lib/components/call/call-errors.js');
    expect(describeMediaError({ error: { type: 'permissions', msg: 'denied' } }).kind).toBe('blocked');
    expect(describeMediaError({ error: { type: 'cam-in-use', msg: 'busy' } }).kind).toBe('busy');
    expect(describeMediaError({ error: { type: 'not-found' } }).kind).toBe('missing');
    expect(describeMediaError({}).kind).toBe('other');
    expect(describeMediaError({ error: { type: 'permissions', msg: 'denied' } }).detail).toMatch(/^media permissions .*denied/);
  });

  it('reads a blocked track; ignores the camera when only sound is used', async () => {
    const { mediaBlocked } = await import('../src/lib/components/call/call-errors.js');
    const tracks = { video: { state: 'blocked', blocked: { byPermissions: true } }, audio: { state: 'playable' } };
    expect(mediaBlocked(tracks, false)).toBe('blocked');
    expect(mediaBlocked(tracks, true)).toBe('');
    expect(mediaBlocked({ video: { state: 'blocked', blocked: { byDeviceInUse: true } } }, false)).toBe('busy');
    expect(mediaBlocked({ video: { state: 'playable' } }, false)).toBe('');
  });
});
