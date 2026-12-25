import { describe, expect, it } from 'vitest';
import { backupOptions, mainOptions, mainValue, parseConnection } from '../src/lib/logic/connection-options.js';

const form = (over = {}) => ({ main: 'daily:video', backup: 'audio', suggestAudio: true, seconds: '30', offerWhatsapp: true, ...over });

describe('Settings → Связь: what is offered', () => {
  it('only the connected services', () => {
    expect(mainOptions(['daily']).map((o) => o.value)).toEqual(['daily:video', 'daily:audio']);
    expect(backupOptions('daily', ['daily'])).toEqual(['audio', 'whatsapp']);
  });
  it('both services: the other one is the backup video', () => {
    expect(mainOptions(['daily', 'whereby']).map((o) => o.value)).toEqual(['daily:video', 'whereby:video', 'daily:audio']);
    expect(backupOptions('whereby', ['daily', 'whereby'])).toEqual(['audio', 'video_backup', 'whatsapp']);
  });
  it('none connected yet: everything, like the mockup', () => {
    expect(mainOptions([]).map((o) => o.value)).toEqual(['daily:video', 'whereby:video', 'daily:audio']);
  });
  it('reads the saved choice back', () => {
    expect(mainValue({ videoProvider: 'daily', defaultChannel: 'audio' })).toBe('daily:audio');
    expect(mainValue({ videoProvider: 'whereby', defaultChannel: 'video_backup' })).toBe('whereby:video');
  });
});

describe('Settings → Связь: saving', () => {
  it('maps the form to the settings row', () => {
    expect(parseConnection(form({ main: 'whereby:video', backup: 'video_backup', seconds: 45 }), ['daily', 'whereby'])).toEqual({
      ok: true,
      settings: {
        videoProvider: 'whereby', backupProvider: 'daily', defaultChannel: 'video', backupChannel: 'video_backup',
        suggestAudio: true, suggestAudioAfterSeconds: 45, offerWhatsapp: true
      }
    });
  });
  it('audio only through Daily', () => {
    const r = parseConnection(form({ main: 'daily:audio', suggestAudio: false, offerWhatsapp: false }), ['daily']);
    expect(r.ok && r.settings).toMatchObject({ videoProvider: 'daily', defaultChannel: 'audio', suggestAudio: false, offerWhatsapp: false });
  });
  it('refuses what the page could not offer', () => {
    expect(parseConnection(form({ main: 'whereby:video' }), ['daily'])).toEqual({ ok: false, error: 'connection.error.main' });
    expect(parseConnection(form({ backup: 'video_backup' }), ['daily'])).toEqual({ ok: false, error: 'connection.error.backup' });
    expect(parseConnection(form({ backup: 'video' }), ['daily'])).toEqual({ ok: false, error: 'connection.error.backup' });
    for (const seconds of ['4', '601', '2.5', 'abc', '']) {
      expect(parseConnection(form({ seconds }), ['daily'])).toEqual({ ok: false, error: 'connection.error.seconds' });
    }
  });
});
