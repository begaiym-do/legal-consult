// Stage 4: Bishkek time, the new-consultation form, WhatsApp messages and the cabinet summary.
import { describe, expect, it } from 'vitest';
import { siteTimeToDate, siteWeek, zoneOffsetMinutes } from '#lib/logic/site-time.js';
import { consultationSummary } from '#lib/logic/consultation-summary.js';
import { parseConsultationForm } from '#lib/server/cabinet/consultation-form.js';
import { accountMessage, roomMessage } from '#lib/server/cabinet/client-messages.js';
import { waLink } from '#lib/server/messaging/wa-link.js';
import { settingsNote } from '#lib/features/consultations/settings-note.js';
import { translate } from '#lib/i18n/translate.js';

const t = (k, p) => translate('ru', k, p);
const form = (values) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(values)) f.set(k, v);
  return f;
};
const good = {
  name: 'Айгуль С.', whatsapp: '555 123 456', date: '2026-12-21', time: '15:00', minutes: '60', channel: 'settings',
  topic: 'Трудовой спор', docUrl: 'https://docs.google.com/document/d/abc/edit'
};
const now = Date.parse('2026-12-20T06:00:00Z');

describe('site time (Bishkek, UTC+6)', () => {
  it('turns a typed date and time into the right moment', () => {
    expect(zoneOffsetMinutes(new Date('2026-12-20T00:00:00Z'))).toBe(360);
    expect(siteTimeToDate('2026-12-21', '15:00').toISOString()).toBe('2026-12-21T09:00:00.000Z');
    expect(siteTimeToDate('2026-12-21', '03:30').toISOString()).toBe('2026-12-20T21:30:00.000Z');
  });
  it('refuses dates that do not exist', () => {
    expect(siteTimeToDate('2026-02-30', '10:00')).toBeNull();
    expect(siteTimeToDate('2026-12-21', '24:00')).toBeNull();
    expect(siteTimeToDate('21.12.2026', '10:00')).toBeNull();
    expect(siteTimeToDate('', '')).toBeNull();
  });
  it('a week runs from Monday 00:00 Bishkek to the next Monday', () => {
    const w = siteWeek(new Date('2026-12-20T10:00:00Z')); // Sunday in Bishkek
    expect(w.from.toISOString()).toBe('2026-12-13T18:00:00.000Z');
    expect(w.to.toISOString()).toBe('2026-12-20T18:00:00.000Z');
  });
});

describe('cabinet summary', () => {
  it('counts today and this week', () => {
    const at = new Date('2026-12-16T06:00:00Z'); // Wednesday
    const list = [{ startsAt: '2026-12-16T09:00:00Z' }, { startsAt: '2026-12-18T09:00:00Z' }, { startsAt: '2026-12-25T09:00:00Z' }];
    expect(consultationSummary(list, at)).toEqual({ today: 1, week: 2 });
    expect(consultationSummary([], at)).toEqual({ today: 0, week: 0 });
  });
});

describe('new consultation form', () => {
  it('accepts a correct form and keeps channel «по настройкам» as null', () => {
    const r = parseConsultationForm(form(good), { now, autoCreateDocument: false });
    expect(r.ok).toBe(true);
    expect(r.consultation).toMatchObject({ name: 'Айгуль С.', whatsapp: '+996555123456', minutes: 60, channel: null });
    expect(r.consultation.startsAt.toISOString()).toBe('2026-12-21T09:00:00.000Z');
    expect(parseConsultationForm(form({ ...good, channel: 'audio' }), { now }).consultation.channel).toBe('audio');
  });
  it('marks each wrong field and keeps what was typed', () => {
    const r = parseConsultationForm(form({ ...good, name: ' ', whatsapp: '12', date: '2026-13-01', minutes: '45', channel: 'fax', docUrl: 'https://evil.example/x' }), { now, autoCreateDocument: false });
    expect(r.ok).toBe(false);
    expect(Object.keys(r.fields).sort()).toEqual(['channel', 'date', 'docUrl', 'minutes', 'name', 'whatsapp']);
    expect(r.values.whatsapp).toBe('12');
  });
  it('needs the document link only while documents are not created automatically', () => {
    expect(parseConsultationForm(form({ ...good, docUrl: '' }), { now, autoCreateDocument: false }).fields?.docUrl).toBe('consultations.error.doc');
    expect(parseConsultationForm(form({ ...good, docUrl: '' }), { now, autoCreateDocument: true }).ok).toBe(true);
  });
  it('does not accept a start hours ago', () => {
    const r = parseConsultationForm(form({ ...good, date: '2026-12-19' }), { now, autoCreateDocument: false });
    expect(r.fields?.date).toBe('consultations.error.past');
  });
});

describe('WhatsApp messages', () => {
  it('wa.me link carries only digits and the encoded text', () => {
    const l = waLink('+996555123456', 'Код: 1 & 2');
    expect(l.url).toBe('https://wa.me/996555123456?text=' + encodeURIComponent('Код: 1 & 2'));
  });
  it('room message has the date in Bishkek, the link and the code', () => {
    const m = roomMessage({ whatsapp: '+996555123456', startsAt: '2026-12-21T09:00:00Z', slug: 'demoaigul01', code: '4827', origin: 'https://site.test', lang: 'ru' });
    expect(m.roomUrl).toBe('https://site.test/room/demoaigul01');
    expect(m.text).toContain('21 декабря в 15:00');
    expect(m.text).toContain('Код: 4827');
    expect(m.url.startsWith('https://wa.me/996555123456?text=')).toBe(true);
  });
  it('account message points to login and signup, with no code', () => {
    const m = accountMessage({ name: 'Айгуль С.', whatsapp: '+996555123456', origin: 'https://site.test', lang: 'ru' });
    expect(m.text).toContain('Айгуль');
    expect(m.text).toContain('https://site.test/login');
    expect(m.text).toContain('https://site.test/signup');
  });
});

describe('settings hint', () => {
  it('names the main and backup way', () => {
    expect(settingsNote({ videoProvider: 'daily', backupProvider: null, defaultChannel: 'video' }, t))
      .toBe('Сейчас в настройках: видео на сайте (Daily), запасной — только звук.');
    expect(settingsNote(null, t)).toBe('');
  });
});
