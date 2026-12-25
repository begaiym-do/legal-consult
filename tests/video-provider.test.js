import { describe, expect, it, vi } from 'vitest';
import { dailyAdapter } from '../src/lib/server/video/daily.js';
import { wherebyAdapter } from '../src/lib/server/video/whereby.js';

vi.mock('../src/lib/server/db/video-rooms.js', () => ({ videoRoomStore: {} }));
const { connectedProviders, endCalls, joinCall, testCall } = await import('../src/lib/server/video/provider.js');

/** A fake video service: answers by "METHOD path", remembers what was asked. */
function fakeApi(routes) {
  const calls = [];
  const fetcher = async (url, init) => {
    const key = `${init.method} ${new URL(url).pathname}`;
    calls.push({ key, body: init.body ? JSON.parse(init.body) : null, auth: init.headers.authorization });
    const [status, body] = routes[key] ?? [404, { error: 'not-found' }];
    return new Response(JSON.stringify(body), { status });
  };
  return { fetcher, calls };
}

function memoryStore() {
  const rows = new Map();
  return {
    rows,
    get: async (id, p) => rows.get(`${id}:${p}`) ?? null,
    save: async (id, p, room) => {
      if (rows.has(`${id}:${p}`)) return { saved: false, room: rows.get(`${id}:${p}`) };
      rows.set(`${id}:${p}`, { provider: p, ...room });
      return { saved: true, room: { provider: p, ...room } };
    },
    list: async (id) => [...rows.entries()].filter(([k]) => k.startsWith(`${id}:`)).map(([, v]) => v),
    remove: async (id, p) => rows.delete(`${id}:${p}`)
  };
}

const NOW = new Date('2026-12-24T10:00:00Z');
const consultation = { id: 'c1', slug: 'abc123def', startsAt: '2026-12-24T10:00:00Z', durationMinutes: 60 };
const settings = { videoProvider: 'daily', backupProvider: 'whereby' };
const DAILY = {
  'POST /v1/rooms': [200, { name: 'lc-abc123def', url: 'https://x.daily.co/lc-abc123def' }],
  'POST /v1/meeting-tokens': [200, { token: 'tok' }],
  'DELETE /v1/rooms/lc-abc123def': [200, { deleted: true }]
};

describe('Daily adapter', () => {
  it('makes a private room that ends after the consultation, and a personal key', async () => {
    const api = fakeApi(DAILY);
    const store = memoryStore();
    const call = await joinCall({ consultation, channel: 'video', settings, who: { name: 'Элина', owner: false } },
      { adapterFor: (p) => (p === 'daily' ? dailyAdapter('key', api.fetcher) : null), store, now: NOW });
    expect(call).toEqual({ kind: 'daily', url: 'https://x.daily.co/lc-abc123def', token: 'tok', provider: 'daily', audioOnly: false });
    const room = api.calls[0];
    expect(room.auth).toBe('Bearer key');
    expect(room.body.privacy).toBe('private');
    // 60 minutes + 4 hours spare after the start
    expect(room.body.properties.exp).toBe(Date.parse('2026-12-24T15:00:00Z') / 1000);
    expect(api.calls[1].body.properties).toMatchObject({ room_name: 'lc-abc123def', user_name: 'Элина', is_owner: false, start_video_off: false });
  });

  it('the second person gets the same room; audio only starts without the camera', async () => {
    const api = fakeApi(DAILY);
    const store = memoryStore();
    const deps = { adapterFor: () => dailyAdapter('key', api.fetcher), store, now: NOW };
    await joinCall({ consultation, channel: 'video', settings, who: { name: 'A', owner: true } }, deps);
    const second = await joinCall({ consultation, channel: 'audio', settings, who: { name: 'B', owner: false } }, deps);
    expect(api.calls.filter((c) => c.key === 'POST /v1/rooms')).toHaveLength(1);
    expect(second.audioOnly).toBe(true);
    expect(api.calls.at(-1).body.properties).toMatchObject({ start_video_off: true, enable_screenshare: false });
  });

  it('a room made by the other side a moment ago is taken, not doubled', async () => {
    const api = fakeApi({ ...DAILY, 'POST /v1/rooms': [400, { info: 'already exists' }], 'GET /v1/rooms/lc-abc123def': [200, DAILY['POST /v1/rooms'][1]] });
    const call = await joinCall({ consultation, channel: 'video', settings, who: { name: 'A', owner: true } },
      { adapterFor: () => dailyAdapter('key', api.fetcher), store: memoryStore(), now: NOW });
    expect(call.kind).toBe('daily');
  });

  it('a failing service never breaks the room', async () => {
    const api = fakeApi({ 'POST /v1/rooms': [500, {}] });
    const call = await joinCall({ consultation, channel: 'video', settings, who: { name: 'A', owner: true } },
      { adapterFor: () => dailyAdapter('key', api.fetcher), store: memoryStore(), now: NOW });
    expect(call).toEqual({ kind: 'none', provider: 'daily', reason: 'failed' });
    const offline = await dailyAdapter('key', async () => { throw new Error('offline'); }).createRoom({ name: 'x', expiresAt: NOW });
    expect(offline).toBeNull();
  });
});

describe('Whereby adapter (backup)', () => {
  it('the lawyer gets the host link, the client the room link with their name', async () => {
    const api = fakeApi({ 'POST /v1/meetings': [201, { meetingId: 'm1', roomUrl: 'https://s.whereby.com/r1', hostRoomUrl: 'https://s.whereby.com/r1?roomKey=k' }] });
    const store = memoryStore();
    const deps = { adapterFor: (p) => (p === 'whereby' ? wherebyAdapter('wkey', api.fetcher) : null), store, now: NOW };
    const lawyer = await joinCall({ consultation, channel: 'video_backup', settings, who: { name: 'Юрист', owner: true } }, deps);
    const client = await joinCall({ consultation, channel: 'video_backup', settings, who: { name: 'Элина', owner: false } }, deps);
    expect(lawyer.kind).toBe('frame');
    expect(lawyer.url).toContain('roomKey=k');
    expect(client.url).not.toContain('roomKey');
    expect(new URL(client.url).searchParams.get('displayName')).toBe('Элина');
    expect(api.calls.filter((c) => c.key === 'POST /v1/meetings')).toHaveLength(1);
  });
});

describe('the common door', () => {
  it('WhatsApp has no call on the site', async () => {
    const call = await joinCall({ consultation, channel: 'whatsapp', settings, who: { name: 'A', owner: true } },
      { adapterFor: () => { throw new Error('must not be asked'); }, store: memoryStore() });
    expect(call).toEqual({ kind: 'whatsapp' });
  });
  it('without a key the service is not connected', async () => {
    expect(connectedProviders(() => null)).toEqual([]);
    expect(connectedProviders((p) => (p === 'daily' ? {} : null))).toEqual(['daily']);
    const call = await joinCall({ consultation, channel: 'video', settings, who: { name: 'A', owner: true } },
      { adapterFor: () => null, store: memoryStore() });
    expect(call).toEqual({ kind: 'none', provider: 'daily', reason: 'notConnected' });
  });
  it('«Завершить» closes every room of the consultation', async () => {
    const api = fakeApi(DAILY);
    const store = memoryStore();
    const adapterFor = () => dailyAdapter('key', api.fetcher);
    await joinCall({ consultation, channel: 'video', settings, who: { name: 'A', owner: true } }, { adapterFor, store, now: NOW });
    await endCalls('c1', { adapterFor, store });
    expect(api.calls.at(-1).key).toBe('DELETE /v1/rooms/lc-abc123def');
    expect(store.rows.size).toBe(0);
  });
  it('a test call is short and only for the lawyer', async () => {
    const api = fakeApi({ 'POST /v1/meeting-tokens': [200, { token: 't' }] });
    api.fetcher = ((f) => async (url, init) => (new URL(url).pathname === '/v1/rooms'
      ? new Response(JSON.stringify({ name: JSON.parse(init.body).name, url: 'https://x.daily.co/test' }), { status: 200 })
      : f(url, init)))(api.fetcher);
    const call = await testCall('daily', 'Юрист', false, { adapterFor: () => dailyAdapter('key', api.fetcher), now: NOW });
    expect(call.kind).toBe('daily');
    expect(api.calls.at(-1).body.properties).toMatchObject({ is_owner: true, exp: Date.parse('2026-12-24T10:15:00Z') / 1000 });
  });
  it('a refused test call says why, without the key', async () => {
    const api = fakeApi({ 'POST /v1/rooms': [401, { error: 'authentication-error', info: 'bad key' }] });
    const call = await testCall('daily', 'A', false, { adapterFor: () => dailyAdapter('secret-key', api.fetcher), now: NOW });
    expect(call).toMatchObject({ kind: 'none', reason: 'failed', detail: 'daily rooms 401 authentication-error: bad key' });
    expect(JSON.stringify(call)).not.toContain('secret-key');
  });

  it('a 400 that is not "already exists" is a refusal, not a room to take', async () => {
    const api = fakeApi({ 'POST /v1/rooms': [400, { error: 'invalid-request-error', info: 'lang is invalid' }] });
    const adapter = dailyAdapter('key', api.fetcher);
    expect(await adapter.createRoom({ name: 'x', expiresAt: NOW })).toBeNull();
    expect(adapter.problem).toBe('rooms 400 invalid-request-error: lang is invalid');
  });
});
