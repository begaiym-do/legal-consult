import { describe, expect, it, vi } from 'vitest';
import { dailyTranscription } from '../src/lib/server/speech/daily-transcription.js';
import { publicState } from '../src/lib/server/room/public-state.js';

vi.mock('../src/lib/server/db/video-rooms.js', () => ({ videoRoomStore: {} }));
const { applyTranscription } = await import('../src/lib/server/speech/provider.js');
const { offsetMs, switchTranscription } = await import('../src/lib/server/room/transcription.js');
const { readTranscriptionStart } = await import('../src/lib/server/db/transcription-settings.js');

function fakeApi(routes) {
  const calls = [];
  const fetcher = async (url, init) => {
    const key = `${init.method} ${new URL(url).pathname}`;
    calls.push({ key, body: init.body ? JSON.parse(init.body) : null });
    const [status, body] = routes[key] ?? [404, { error: 'not-found' }];
    return new Response(JSON.stringify(body), { status });
  };
  return { fetcher, calls };
}

const store = (room) => ({ get: async () => room });

describe('Daily transcription', () => {
  it('starts in Russian and stops in the consultation room', async () => {
    const api = fakeApi({
      'POST /v1/rooms/lc-1/transcription/start': [200, {}],
      'POST /v1/rooms/lc-1/transcription/stop': [200, {}]
    });
    const speech = dailyTranscription('key', api.fetcher);
    expect(await speech.start('lc-1')).toBe(true);
    expect(await speech.stop('lc-1')).toBe(true);
    expect(api.calls[0].body).toEqual({ language: 'ru' });
  });

  it('a second start is fine, a refusal is not', async () => {
    const twice = fakeApi({ 'POST /v1/rooms/lc-1/transcription/start': [400, { info: 'transcription already started' }] });
    expect(await dailyTranscription('key', twice.fetcher).start('lc-1')).toBe(true);
    const refused = fakeApi({ 'POST /v1/rooms/lc-1/transcription/start': [403, { info: 'not allowed on this plan' }] });
    expect(await dailyTranscription('key', refused.fetcher).start('lc-1')).toBe(false);
  });
});

describe('the speech door', () => {
  const room = { roomName: 'lc-1' };
  it('starts and stops through the service', async () => {
    const speech = { start: vi.fn(async () => true), stop: vi.fn(async () => true) };
    expect(await applyTranscription('c1', 'on', { service: () => speech, store: store(room) })).toBe(true);
    expect(await applyTranscription('c1', 'paused', { service: () => speech, store: store(room) })).toBe(true);
    expect(speech.start).toHaveBeenCalledWith('lc-1');
    expect(speech.stop).toHaveBeenCalledWith('lc-1');
  });

  it('without a Daily room or key nothing starts, and stopping is harmless', async () => {
    expect(await applyTranscription('c1', 'on', { service: () => null, store: store(room) })).toBe(false);
    expect(await applyTranscription('c1', 'on', { service: () => ({}), store: store(null) })).toBe(false);
    expect(await applyTranscription('c1', 'off', { service: () => null, store: store(null) })).toBe(true);
  });

  it('never throws', async () => {
    const broken = { start: async () => { throw new Error('x'); } };
    expect(await applyTranscription('c1', 'on', { service: () => broken, store: store(room) })).toBe(false);
  });
});

describe('the lawyer switch', () => {
  it('goes back to off when the service does not start', async () => {
    const set = vi.fn(async () => {});
    await expect(switchTranscription({}, { id: 'c1' }, 'on', { set, apply: async () => false }))
      .rejects.toMatchObject({ code: 'SPEECH_FAILED' });
    expect(set.mock.calls.map((c) => c[2])).toEqual(['on', 'off']);
  });

  it('on, pause and off go through', async () => {
    const set = vi.fn(async () => {});
    for (const s of ['on', 'paused', 'off']) await switchTranscription({}, { id: 'c1' }, s, { set, apply: async () => true });
    expect(set.mock.calls.map((c) => c[2])).toEqual(['on', 'paused', 'off']);
  });

  it('refuses an unknown state before asking the database', async () => {
    const set = vi.fn();
    await expect(switchTranscription({}, { id: 'c1' }, 'record', { set, apply: async () => true })).rejects.toMatchObject({ code: 'BAD_STATE' });
    expect(set).not.toHaveBeenCalled();
  });

  it('places a phrase by time since the start', () => {
    expect(offsetMs('2027-01-01T10:00:00Z', Date.parse('2027-01-01T10:02:00Z'))).toBe(120000);
    expect(offsetMs(null, 5)).toBe(0);
  });
});

describe('off by default: rooms as before', () => {
  const room = {
    slug: 's', topic: '', startsAt: '', durationMinutes: 60, status: 'live', docUrl: null, channel: 'video',
    startedAt: null, endedAt: null, billedMinutes: null, amount: null, pricePerMinute: 20, laws: [], serverNow: '',
    client: { name: 'A', whatsapp: '' }, transcription: 'off', transcriptConsent: false
  };
  it('a room without the setting offers no transcription', () => {
    expect(publicState(room, 'client', 'ru').transcriptionStart).toBe('none');
  });
  it('an unreadable setting means not offered', async () => {
    const db = { from: () => ({ select: () => ({ maybeSingle: async () => ({ data: null, error: { code: 'x' } }) }) }) };
    expect(await readTranscriptionStart(db)).toBe('none');
  });
});
