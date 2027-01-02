// Personal cabinet of the client: the top banner follows the booking rule, each consultation gets its label,
// the page needs a cabinet session, and a client can open only their own receipt.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ rows: {}, filters: [] }));
vi.mock('../src/lib/server/db/connection.js', () => ({
  rpc: vi.fn(),
  serverDb: () => ({
    from(table) {
      const f = {};
      const q = {
        select() { return q; }, order() { return q; }, in() { return q; },
        eq(k, v) { f[k] = v; state.filters.push([table, k, v]); return q; },
        limit() { return Promise.resolve({ data: (state.rows[table] ?? []).filter((r) => Object.entries(f).every(([k, v]) => r[k] === v)), error: null }); },
        maybeSingle() {
          const r = (state.rows[table] ?? []).find((x) => Object.entries(f).every(([k, v]) => x[k] === v));
          return Promise.resolve({ data: r ?? null, error: null });
        }
      };
      return q;
    },
    storage: { from: () => ({ createSignedUrl: async (path) => ({ data: { signedUrl: `https://storage.test/${path}` }, error: null }) }) }
  })
}));

const { accountBanner, consultationLabel, nextOf, pendingOf } = await import('../src/lib/logic/account.js');
const { clientConsultations, clientReceiptLink } = await import('../src/lib/server/db/client-account.js');
const { load } = await import('../src/routes/(site)/account/+page.server.js');
const docsPage = await import('../src/routes/(site)/account/documents/[id]/+page.server.js');

const c = (status, payment = null, startsAt = '2026-12-07T09:00:00Z') => ({ status, startsAt, payment });

beforeEach(() => { state.rows = {}; state.filters = []; });

describe('personal cabinet rules', () => {
  it('banner: pay while a payment is open, then «on check», else booking is open', () => {
    expect(accountBanner([])).toBe('open');
    expect(accountBanner([c('ended', { status: 'confirmed' })])).toBe('open');
    expect(accountBanner([c('ended', { status: 'pending' }), c('ended', { status: 'confirmed' })])).toBe('pending');
    expect(accountBanner([c('ended', { status: 'pending' }), c('ended', { status: 'rejected' })])).toBe('pay');
    expect(accountBanner([c('ended', { status: 'unpaid' })])).toBe('pay');
  });
  it('«Вы записаны» while a consultation is ahead and nothing is to pay; it speaks of the nearest one', () => {
    const list = [c('scheduled', null, '2026-12-20'), c('scheduled', null, '2026-12-07'), c('ended', { status: 'confirmed' })];
    expect(accountBanner(list)).toBe('booked');
    expect(nextOf(list)?.startsAt).toBe('2026-12-07');
    expect(accountBanner([c('scheduled'), c('ended', { status: 'unpaid' })])).toBe('pay');
    expect(accountBanner([c('cancelled')])).toBe('open');
  });
  it('a summary counts only when sent and the consultation ended', async () => {
    state.rows.consultations = [
      { client_id: 'me', id: 'k1', starts_at: 's', duration_minutes: 30, status: 'ended', summary: [{ status: 'reviewed' }], docs: [], payment: [] },
      { client_id: 'me', id: 'k2', starts_at: 's', duration_minutes: 30, status: 'ended', summary: { status: 'sent' }, docs: [{ count: 0 }], payment: null }
    ];
    expect((await clientConsultations('me')).map((x) => x.summarySent)).toEqual([false, true]);
  });
  it('the «on check» banner speaks of the oldest receipt on check', () => {
    const list = [c('ended', { status: 'pending', code: '2' }, '2026-12-07'), c('ended', { status: 'pending', code: '1' }, '2026-11-07')];
    expect(pendingOf(list)?.payment?.code).toBe('1');
  });
  it('labels every state of a consultation', () => {
    expect(consultationLabel(c('scheduled'))).toEqual({ key: 'upcoming', tone: 'info' });
    expect(consultationLabel(c('cancelled', { status: 'unpaid' }))).toEqual({ key: 'cancelled', tone: 'done' });
    expect(['confirmed', 'paid_no_receipt', 'pending', 'rejected', 'unpaid'].map((s) => consultationLabel(c('ended', { status: s })).key))
      .toEqual(['paid', 'paid', 'pending', 'rejected', 'unpaid']);
  });
});

describe('personal cabinet data', () => {
  it('reads only this client\u2019s consultations and shapes them', async () => {
    state.rows.consultations = [
      { client_id: 'me', id: 'k1', starts_at: 's', duration_minutes: 30, billed_minutes: 47, topic: 'T', doc_url: null, status: 'ended',
        room_slug: 'r1', summary: { status: 'sent' }, docs: [{ count: 2 }],
        payment: [{ id: 'p1', amount: 4700, payment_code: '583214', status: 'pending', receipt_path: 'p1/a.jpg' }] },
      { client_id: 'other', id: 'k2', starts_at: 's', duration_minutes: 30, billed_minutes: null, topic: null, doc_url: null, status: 'ended', payment: [] }
    ];
    const list = await clientConsultations('me');
    expect(list).toEqual([{ id: 'k1', startsAt: 's', minutes: 47, topic: 'T', docUrl: null, status: 'ended',
      slug: 'r1', summarySent: true, documents: 2,
      payment: { id: 'p1', amount: 4700, code: '583214', status: 'pending', hasReceipt: true } }]);
    expect(state.filters).toContainEqual(['consultations', 'client_id', 'me']);
  });
  it('a receipt of another client is not found', async () => {
    state.rows.payments = [{ id: 'p1', client_id: 'other', receipt_path: 'p1/a.jpg', receipt_file_name: 'a.jpg' }];
    await expect(clientReceiptLink('me', 'p1')).rejects.toMatchObject({ code: 'NOT_FOUND' });
    state.rows.payments[0].client_id = 'me';
    expect(await clientReceiptLink('me', 'p1')).toBe('https://storage.test/p1/a.jpg');
  });
  it('the page needs a cabinet session; a room session goes to login', async () => {
    const url = new URL('https://site.test/account');
    await expect(load(/** @type {any} */ ({ url, locals: { client: { kind: 'room', clientId: 'me' } } }))).rejects.toMatchObject({ status: 303, location: '/login' });
    state.rows.clients = [{ id: 'me', name: 'Айгуль С.', whatsapp: '+996700123456' }];
    const data = await load(/** @type {any} */ ({ url, locals: { client: { kind: 'account', clientId: 'me', name: 'Айгуль' } } }));
    // the change of e-mail and password is off by default: no e-mail goes to the page, as before
    expect(data).toMatchObject({ name: 'Айгуль С.', whatsapp: '+996700123456', consultations: [], failed: false, toPay: null, email: null });
  });
  it('«Мои документы»: only with a cabinet session and only for the client\u2019s own consultation', async () => {
    const ev = (clientId, kind = 'account') => /** @type {any} */ ({ params: { id: 'k1' }, locals: { client: { kind, clientId } } });
    await expect(docsPage.load(ev('me', 'room'))).rejects.toMatchObject({ status: 303, location: '/login' });
    state.rows.consultations = [{ id: 'k1', client_id: 'other', starts_at: 's', topic: 'T', status: 'scheduled' }];
    await expect(docsPage.load(ev('me'))).rejects.toMatchObject({ status: 404 });
    const upload = await docsPage.actions.prepareDoc(/** @type {any} */ ({ ...ev('me'), request: new Request('https://x', { method: 'POST', body: new FormData() }) }));
    expect(upload).toMatchObject({ status: 403 });
    expect(state.filters).toContainEqual(['consultations', 'client_id', 'me']);
  });
});
