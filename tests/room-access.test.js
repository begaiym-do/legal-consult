import { beforeEach, describe, expect, it, vi } from 'vitest';

const ROOM = {
  id: 'c1', slug: 'room1', topic: 'Topic', startsAt: '2026-12-24T10:00:00Z', durationMinutes: 60, status: 'live',
  docUrl: null, plannedChannel: 'video', channel: 'video', startedAt: '2026-12-24T10:00:00Z', endedAt: null,
  billedMinutes: null, amount: null, pricePerMinute: 100, client: { name: 'Elina', whatsapp: '+996555210778' },
  laws: [], serverNow: '2026-12-24T10:05:00Z'
};
const clientRoom = vi.fn();
vi.mock('../src/lib/server/db/room.js', () => ({ clientRoom: (...a) => clientRoom(...a) }));

const { roomForClient } = await import('../src/lib/server/room/client-room.js');
const { publicState } = await import('../src/lib/server/room/public-state.js');
const { chooseChannel, providerFor } = await import('../src/lib/server/video/choose-provider.js');

describe('who may open a room', () => {
  beforeEach(() => clientRoom.mockReset().mockResolvedValue(ROOM));

  it('nobody without a session', async () => {
    expect(await roomForClient('room1', null)).toBeNull();
    expect(clientRoom).not.toHaveBeenCalled();
  });
  it('a room code opens only its own consultation', async () => {
    expect(await roomForClient('room1', { clientId: 'k1', kind: 'room', consultationId: 'c1' })).toBe(ROOM);
    expect(await roomForClient('room1', { clientId: 'k1', kind: 'room', consultationId: 'other' })).toBeNull();
    expect(await roomForClient('room1', { clientId: 'k1', kind: 'room', consultationId: null })).toBeNull();
  });
  it('a cabinet session opens the client’s own consultations; the database checks the owner', async () => {
    expect(await roomForClient('room1', { clientId: 'k1', kind: 'account', consultationId: null })).toBe(ROOM);
    expect(clientRoom).toHaveBeenCalledWith('room1', 'k1');
    clientRoom.mockResolvedValue(null);
    expect(await roomForClient('room1', { clientId: 'k2', kind: 'account', consultationId: null })).toBeNull();
  });
});

describe('what the browser gets', () => {
  it('only the fields the screens show', () => {
    const state = publicState(ROOM, 'client', 'ru');
    expect(Object.keys(state).sort()).toEqual([
      'amount', 'billedMinutes', 'captionLang', 'channel', 'clientName', 'clientWhatsapp', 'docUrl', 'durationMinutes', 'endedAt',
      'laws', 'lawyerName', 'pricePerMinute', 'role', 'serverNow', 'slug', 'startedAt', 'startsAt', 'status', 'topic',
      'transcriptConsent', 'transcription', 'transcriptionStart'
    ]);
    expect(state).not.toHaveProperty('id');
    expect(state).not.toHaveProperty('plannedChannel');
    expect(state.lawyerName).toBeTruthy();
  });
});

describe('how a consultation is held', () => {
  it('the consultation’s choice first, then settings, then the default', () => {
    expect(chooseChannel('audio', { defaultChannel: 'whatsapp' })).toBe('audio');
    expect(chooseChannel(null, { defaultChannel: 'whatsapp' })).toBe('whatsapp');
    expect(chooseChannel('nonsense', null)).toBe('video');
  });
  it('picks the video service for a channel', () => {
    const s = { videoProvider: 'daily', backupProvider: 'whereby' };
    expect(providerFor('video', s)).toBe('daily');
    expect(providerFor('audio', s)).toBe('daily');
    expect(providerFor('video_backup', s)).toBe('whereby');
    expect(providerFor('whatsapp', s)).toBeNull();
    expect(providerFor('video', null)).toBe('daily');
  });
});
