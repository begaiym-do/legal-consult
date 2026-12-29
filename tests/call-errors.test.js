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
