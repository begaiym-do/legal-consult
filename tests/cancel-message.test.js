import { describe, expect, it } from 'vitest';
import { roomMessage, cancelMessage } from '../src/lib/server/cabinet/client-messages.js';
import { CANCEL_REASON_MAX, cancelText } from '../src/lib/logic/cancel-message.js';
import { translate } from '../src/lib/i18n/translate.js';

const AT = '2026-12-28T08:00:00Z'; // 14:00 in Bishkek

describe('move and cancel messages', () => {
  it('cancel: date and time in Bishkek, the reason and where to book again', () => {
    const text = cancelText(translate, { startsAt: AT, reason: '  Заболел.  ', origin: 'https://precedent.kg', lang: 'ru' });
    expect(text).toContain('28 декабря в 14:00');
    expect(text).toContain('Причина: Заболел.');
    expect(text).toContain('https://precedent.kg/book');
  });

  it('cancel without a reason says nothing about a reason', () => {
    const text = cancelText(translate, { startsAt: AT, reason: '   ', origin: 'https://precedent.kg', lang: 'ru' });
    expect(text).not.toContain('Причина');
  });

  it('the reason is cut as the database cuts it, and the sent message matches the preview', () => {
    const reason = 'а'.repeat(CANCEL_REASON_MAX + 50);
    const preview = cancelText(translate, { startsAt: AT, reason, origin: 'https://x', lang: 'ru' });
    expect(preview).toContain('а'.repeat(CANCEL_REASON_MAX) + '\n');
    const sent = cancelMessage({ whatsapp: '+996555000111', startsAt: AT, reason, origin: 'https://x', lang: 'ru' });
    expect(sent.text).toBe(preview);
    expect(sent.url).toContain('996555000111');
  });

  it('move: new time, the same link and the new code', () => {
    const m = roomMessage({ whatsapp: '+996555000111', startsAt: AT, slug: 'abc123def0', code: '583214', origin: 'https://x', lang: 'ru', key: 'consultations.message.moved' });
    expect(m.text).toContain('перенесена на 28 декабря в 14:00');
    expect(m.text).toContain('https://x/room/abc123def0');
    expect(m.text).toContain('583214');
  });

  it('a Russian text has Russian dates even when Kyrgyz is chosen (no Kyrgyz text yet)', () => {
    const cancel = cancelMessage({ whatsapp: '+996555000111', startsAt: AT, reason: 'Test', origin: 'https://x', lang: 'ky' });
    expect(cancel.text).toContain('28 декабря в 14:00');
    const moved = roomMessage({ whatsapp: '+996555000111', startsAt: AT, slug: 'abc123def0', code: '1234', origin: 'https://x', lang: 'ky', key: 'consultations.message.moved' });
    expect(moved.text).toContain('28 декабря в 14:00');
  });
});
