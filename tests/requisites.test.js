import { describe, expect, it } from 'vitest';
import { changes, clientView, fromRow, groupAccount, purposeText } from '../src/lib/logic/requisites.js';
import { parseRequisites, toRow } from '../src/lib/server/cabinet/requisites-form.js';

const base = {
  recipient: 'Токтакунов Нурбек', showBank: true, bankName: 'Пример Банк', account: '1234 5678 9012 3456', bik: '123456',
  inn: '12345678901234', showPhone: false, phoneBank: '', phone: '', purpose: 'Оплата консультации, код [код платежа]', isExample: true
};
const parse = (over) => parseRequisites(JSON.stringify({ ...base, ...over }));

describe('requisites for the client', () => {
  it('puts the payment code into the purpose, as in the mockup', () => {
    expect(purposeText(base.purpose, '583214')).toBe('Оплата консультации, код 583 214');
  });

  it('shows only the ways that are turned on', () => {
    expect(clientView({ ...base, account: '1234567890123456' })).toEqual({ recipient: base.recipient, bank: 'Пример Банк', account: '1234 5678 9012 3456' });
    expect(clientView({ ...base, showBank: false, showPhone: true, phone: '+996700000000', phoneBank: 'Кошелёк' }))
      .toEqual({ recipient: base.recipient, phone: '+996700000000', phoneBank: 'Кошелёк' });
    expect(groupAccount('12345678901')).toBe('1234 5678 901');
  });

  it('reads old snapshots that had one «method»', () => {
    expect(fromRow({ recipient_name: 'X', method: 'phone', phone: '+996700000000' })).toMatchObject({ showBank: false, showPhone: true });
  });

  it('history: lists only what changed', () => {
    const after = { ...base, bankName: 'Другой банк', showPhone: true };
    expect(changes(base, after)).toEqual([
      { field: 'bankName', before: 'Пример Банк', after: 'Другой банк' },
      { field: 'showPhone', before: false, after: true }
    ]);
    expect(changes(null, base)).toEqual([]);
  });
});

describe('Settings → Реквизиты form', () => {
  it('accepts the mockup requisites; spaces in the account go away', () => {
    const r = parse({});
    expect(r.ok).toBe(true);
    if (r.ok) expect(toRow(r.requisites)).toMatchObject({ account_number: '1234567890123456', phone: null, is_example: false });
  });

  it('names the field that is wrong', () => {
    expect(parse({ recipient: 'X' })).toEqual({ ok: false, field: 'recipient' });
    expect(parse({ showBank: false })).toEqual({ ok: false, field: 'ways' });
    expect(parse({ account: '123' })).toEqual({ ok: false, field: 'account' });
    expect(parse({ bik: '12' })).toEqual({ ok: false, field: 'bik' });
    expect(parse({ showPhone: true, phone: '0700 000 000' })).toEqual({ ok: false, field: 'phone' });
    expect(parse({ purpose: 'Оплата консультации' })).toEqual({ ok: false, field: 'purposeTag' });
    expect(parseRequisites('not json')).toEqual({ ok: false, field: 'form' });
  });

  it('BIK and INN may stay empty; a phone in groups is fine', () => {
    expect(parse({ bik: '', inn: '' }).ok).toBe(true);
    expect(parse({ showPhone: true, phone: '+996 700 000 000' }).ok).toBe(true);
  });
});
