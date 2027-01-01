// Cabinet → Payments: tabs and totals, the amount check, the ready WhatsApp texts and the page actions
// (confirm, «not found», mark paid, reminder) against a fake database of the lawyer.
import { describe, expect, it } from 'vitest';
import { amountDiff, daysWaiting, groupPayments, paymentTotals, tabOf } from '../src/lib/logic/payments.js';
import { paymentMessage, paymentText } from '../src/lib/server/cabinet/payment-messages.js';
import { fromPaymentRow } from '../src/lib/server/db/payments.js';
import { actions, load } from '../src/routes/cabinet/(app)/payments/+page.server.js';

const ID = '5f1d2c3b-1111-4222-8333-444455556666';
const row = (o = {}) => ({
  id: ID, amount: 4700, payment_code: '583214', status: 'pending', transfer_amount: 4700, transfer_date: '2026-12-07',
  client_comment: null, submitted_at: '2026-12-07T10:12:00Z', decided_at: null, receipt_path: `${ID}/a.jpg`,
  receipt_file_name: 'kvitanciya_07-12.jpg', receipt_size_bytes: 1_200_000, reject_reason: null, reject_note: null,
  created_at: '2026-12-07T09:50:00Z',
  client: { id: 'c1', name: 'Айгуль Садыкова', whatsapp: '+996700123456' },
  consultation: { id: 'k1', starts_at: '2026-12-07T09:00:00Z', billed_minutes: 47, price_per_minute: 100, topic: 'Трудовой спор' },
  ...o
});
const origin = 'https://example.test';

/** A lawyer's client: one payment row, rpc answers by name. */
function fakeDb(rows, rpcAnswers = {}) {
  const calls = [];
  const query = {
    select() { return query; }, order() { return query; }, limit() { return Promise.resolve({ data: rows, error: null }); },
    eq(_, id) { query._id = id; return query; },
    maybeSingle() { return Promise.resolve({ data: rows.find((r) => r.id === query._id) ?? null, error: null }); }
  };
  return {
    calls,
    from: () => query,
    rpc: async (name, args) => { calls.push({ name, args }); return rpcAnswers[name] ?? { data: null, error: null }; }
  };
}
const formOf = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
const event = (db, form) => ({ request: { formData: async () => formOf(form) }, locals: { supabase: db, lang: 'ru' }, url: new URL(`${origin}/cabinet/payments`) });

describe('payment tabs and totals', () => {
  it('puts each status in its tab and the oldest receipt first', () => {
    expect(['pending', 'unpaid', 'confirmed', 'paid_no_receipt', 'rejected'].map(tabOf)).toEqual(['review', 'unpaid', 'done', 'done', 'rejected']);
    const g = groupPayments([
      { status: 'pending', submittedAt: '2026-12-08T10:00:00Z', id: 'b' }, { status: 'pending', submittedAt: '2026-12-07T10:00:00Z', id: 'a' },
      { status: 'unpaid', id: 'u' }
    ]);
    expect(g.review.map((p) => p.id)).toEqual(['a', 'b']);
    expect(g.unpaid.map((p) => p.id)).toEqual(['u']);
  });

  it('counts «not paid» with «not found» and confirmed only this month in Bishkek', () => {
    const now = new Date('2026-12-31T20:00:00Z'); // already 1 January in Bishkek
    const t = paymentTotals([
      { status: 'pending', amount: 4700 }, { status: 'unpaid', amount: 3500 }, { status: 'rejected', amount: 2600 },
      { status: 'confirmed', amount: 1000, decidedAt: '2026-12-31T19:30:00Z' }, { status: 'confirmed', amount: 500, decidedAt: '2026-12-20T10:00:00Z' }
    ], now);
    expect(t.review).toEqual({ count: 1, sum: 4700 });
    expect(t.open).toEqual({ count: 2, sum: 6100 });
    expect(t.month).toEqual({ count: 1, sum: 1000 });
    expect(t.monthIndex).toBe(1);
  });

  it('compares the amounts and counts the days without payment', () => {
    expect(amountDiff({ amount: 5800, transferAmount: 5600 })).toBe(-200);
    expect(amountDiff({ amount: 4700, transferAmount: 4700 })).toBe(0);
    expect(amountDiff({ amount: 4700, transferAmount: null })).toBeNull();
    expect(daysWaiting('2026-12-02T12:00:00Z', new Date('2026-12-09T05:00:00Z'))).toBe(7);
    expect(daysWaiting('2026-12-09T01:00:00Z', new Date('2026-12-09T05:00:00Z'))).toBe(0);
  });
});

describe('ready WhatsApp texts', () => {
  const payment = fromPaymentRow(row());
  it('writes the reminder with the date, amount, code and the payment page', () => {
    const text = paymentText('remind', { payment, origin, lang: 'ru' });
    expect(text).toContain('Здравствуйте, Айгуль!');
    expect(text).toContain('7 декабря: 4 700 сом, код платежа 583 214');
    expect(text).toContain(`${origin}/pay/${ID}`);
  });

  it('opens WhatsApp for the client number through server/messaging', () => {
    const m = paymentMessage(payment, 'Текст');
    expect(m.url).toBe('https://wa.me/996700123456?text=%D0%A2%D0%B5%D0%BA%D1%81%D1%82');
  });

  it('after confirming points to the booking page', () => {
    expect(paymentText('paid', { payment, origin, lang: 'ru' })).toContain(`${origin}/book`);
  });
});

describe('payments page', () => {
  it('opens the payment from the letter without confirming it', async () => {
    const db = fakeDb([row()]);
    const data = await load({ locals: { supabase: db, lang: 'ru' }, url: new URL(`${origin}/cabinet/payments?p=${ID}&confirm=1`), depends() {} });
    expect(data.tab).toBe('review');
    expect(data.selectedId).toBe(ID);
    expect(data.fromLetter).toBe(true);
    expect(db.calls).toEqual([]);
  });

  it('confirms and returns the message for WhatsApp', async () => {
    const db = fakeDb([row()]);
    const r = await actions.confirm(event(db, { id: ID }));
    expect(db.calls).toEqual([{ name: 'confirm_payment', args: { p_id: ID } }]);
    expect(r.done).toBe('paid');
    expect(r.message.url).toMatch(/^https:\/\/wa\.me\/996700123456\?text=/);
  });

  it('shows the database answer when the payment was already checked', async () => {
    const db = fakeDb([row()], { confirm_payment: { data: null, error: { code: 'P0001', message: 'NOT_PENDING' } } });
    const r = await actions.confirm(event(db, { id: ID }));
    expect(r.status).toBe(400);
    expect(r.data.error).toBe('NOT_PENDING');
  });

  it('«not found»: the ready text is not kept as a note, the lawyer\'s own words are', async () => {
    const payment = fromPaymentRow(row());
    const ready = paymentText('reject', { payment, origin, lang: 'ru' });
    const db = fakeDb([row()]);
    await actions.reject(event(db, { id: ID, reason: 'no_code', text: ready }));
    expect(db.calls[0]).toEqual({ name: 'reject_payment', args: { p_id: ID, p_reason: 'no_code', p_note: '' } });
    await actions.reject(event(db, { id: ID, reason: 'amount_mismatch', text: 'Пришло 5 600, доплатите 200' }));
    expect(db.calls[1].args.p_note).toBe('Пришло 5 600, доплатите 200');
  });

  it('refuses an unknown reason and an empty message', async () => {
    const db = fakeDb([row()]);
    expect((await actions.reject(event(db, { id: ID, reason: 'bank', text: 'x' }))).data.field).toBe('reason');
    expect((await actions.reject(event(db, { id: ID, reason: 'other', text: '  ' }))).data.field).toBe('text');
    expect(db.calls).toEqual([]);
  });

  it('marks paid without a receipt and makes the reminder link from the lawyer\'s text', async () => {
    const db = fakeDb([row({ status: 'unpaid', receipt_path: null, transfer_amount: null })]);
    await actions.markPaid(event(db, { id: ID }));
    expect(db.calls).toEqual([{ name: 'mark_paid_without_receipt', args: { p_id: ID } }]);
    const r = await actions.remind(event(db, { id: ID, text: 'Напоминаю об оплате' }));
    expect(r.reminder.message.url).toContain(encodeURIComponent('Напоминаю об оплате'));
  });
});
