// Payment page: the form check, the upload note, the return after login and the letter to the lawyer.
import { describe, expect, it } from 'vitest';
import { safeReturn } from '../src/lib/server/auth/return-to.js';
import { checkFileInfo, openUpload, parseReceiptForm, sealUpload } from '../src/lib/server/pay/receipt-form.js';
import { buildReceiptLetter, paymentUrl } from '../src/lib/server/pay/receipt-letter.js';
import { clientView } from '../src/lib/logic/requisites.js';
import { formatNumericDate } from '../src/lib/logic/format.js';
import { siteDay } from '../src/lib/logic/site-time.js';

const PAY = '5f1d2c3b-1111-4222-8333-444455556666';
const consultation = { startsAt: '2026-12-07T09:00:00Z' };
const now = new Date('2026-12-08T10:00:00Z');
const form = (values) => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ upload: 'u', fileName: 'kvitanciya.jpg', amount: '4 700', date: '2026-12-08', comment: '', ...values })) f.set(k, v);
  return f;
};

describe('receipt form', () => {
  it('accepts the mockup values, the amount with a space', () => {
    expect(parseReceiptForm(form({}), consultation, now)).toEqual({
      ok: true, data: { upload: 'u', fileName: 'kvitanciya.jpg', amount: 4700, date: '2026-12-08', comment: '' }
    });
  });

  it('names the field that is wrong', () => {
    expect(parseReceiptForm(form({ amount: '0' }), consultation, now)).toEqual({ ok: false, field: 'amount' });
    expect(parseReceiptForm(form({ amount: '47,5' }), consultation, now)).toEqual({ ok: false, field: 'amount' });
    expect(parseReceiptForm(form({ date: '2026-12-06' }), consultation, now)).toEqual({ ok: false, field: 'date' });
    expect(parseReceiptForm(form({ date: '2026-12-09' }), consultation, now)).toEqual({ ok: false, field: 'date' });
    expect(parseReceiptForm(form({ comment: 'x'.repeat(301) }), consultation, now)).toEqual({ ok: false, field: 'comment' });
    expect(parseReceiptForm(form({ upload: '' }), consultation, now)).toEqual({ ok: false, field: 'file' });
  });

  it('keeps a safe file name only', () => {
    const r = parseReceiptForm(form({ fileName: '../../etc/<x>.jpg' }), consultation, now);
    expect(r.ok && r.data.fileName).toBe('x.jpg');
  });

  it('checks the file before the upload link', () => {
    expect(checkFileInfo(1200, 'image/jpeg')).toBeNull();
    expect(checkFileInfo(0, 'image/jpeg')).toBe('empty');
    expect(checkFileInfo(11 * 1024 * 1024, 'application/pdf')).toBe('tooBig');
    expect(checkFileInfo(1200, 'image/heic')).toBe('type');
  });

  it('an upload note works only for its own payment', () => {
    const note = sealUpload(PAY, 'abc');
    expect(openUpload(note, PAY)).toBe('abc');
    expect(openUpload(note, '00000000-0000-4000-8000-000000000000')).toBeNull();
    expect(openUpload('forged', PAY)).toBeNull();
  });
});

describe('return after login', () => {
  it('only to a payment page of this site', () => {
    expect(safeReturn(`/pay/${PAY}`)).toBe(`/pay/${PAY}`);
    expect(safeReturn('https://evil.example/pay/x')).toBeNull();
    expect(safeReturn('//evil.example')).toBeNull();
    expect(safeReturn('/cabinet')).toBeNull();
    expect(safeReturn(null)).toBeNull();
  });
});

describe('days and the client view', () => {
  it('the site day is the Bishkek day', () => {
    expect(siteDay(new Date('2026-12-07T20:00:00Z'))).toBe('2026-12-08');
    expect(formatNumericDate('2026-12-07')).toBe('07.12.2026');
  });

  it('with the code, the client sees the purpose with that code', () => {
    const r = { recipient: 'Т', showBank: true, bankName: 'Б', account: '1234567890', bik: '', inn: '', showPhone: false,
      phoneBank: '', phone: '', purpose: 'Оплата консультации, код [код платежа]', isExample: false };
    expect(clientView(r, '583214').purpose).toBe('Оплата консультации, код 583 214');
  });
});

describe('letter to the lawyer', () => {
  const letter = buildReceiptLetter({
    origin: 'https://site.example',
    payment: { id: PAY, amount: 4700, code: '583214', consultation: { startsAt: '2026-12-07T09:00:00Z', minutes: 47, pricePerMinute: 100, topic: 'Трудовой спор' } },
    client: { name: 'Айгуль С.', whatsapp: '+996700123456' },
    transfer: { amount: 4700, date: '2026-12-07', comment: '<b>с карты</b>' },
    file: { name: 'kvitanciya.jpg', sizeBytes: 1258291, base64: 'AAAA' }
  });

  it('has the subject and lines of the mockup', () => {
    expect(letter.subject).toBe('Оплата 4 700 сом · код 583 214 · Айгуль С.');
    expect(letter.text).toContain('Айгуль С. · +996 700 123 456');
    expect(letter.text).toContain('7 декабря, 15:00 · Трудовой спор');
    expect(letter.text).toContain('47 × 100 сом');
    expect(letter.text).toContain('4 700 сом / 4 700 сом · совпадает');
    expect(letter.text).toContain('07.12.2026');
  });

  it('attaches the receipt and escapes what the client wrote', () => {
    expect(letter.attachments).toEqual([{ filename: 'kvitanciya.jpg', content: 'AAAA' }]);
    expect(letter.html).not.toContain('<b>с карты</b>');
    expect(letter.html).toContain('&lt;b&gt;');
  });

  it('buttons only open the payment in the cabinet', () => {
    expect(letter.html).toContain(paymentUrl('https://site.example', PAY, true).replace(/&/g, '&amp;'));
    expect(paymentUrl('https://site.example', PAY)).toBe(`https://site.example/cabinet/payments?p=${PAY}`);
  });
});
