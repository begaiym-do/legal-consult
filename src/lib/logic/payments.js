// Cabinet → Payments: which tab a payment is in, the three totals at the top, the amount check and
// how long a client has not paid. Plain rules, no database: the page and the tests use the same code.
import { siteDay } from './site-time.js';

/** Tabs of the mockup (Payments): waiting for the lawyer, not paid, confirmed, «not found». */
export const PAYMENT_TABS = /** @type {const} */ (['review', 'unpaid', 'done', 'rejected']);

/** @type {Record<string, typeof PAYMENT_TABS[number]>} */
const TAB_OF = { pending: 'review', unpaid: 'unpaid', confirmed: 'done', paid_no_receipt: 'done', rejected: 'rejected' };

/** @param {string} status */
export const tabOf = (status) => TAB_OF[status] ?? 'unpaid';

/**
 * @template {{ status: string }} P
 * @param {P[]} list
 */
export function groupPayments(list) {
  /** @type {Record<typeof PAYMENT_TABS[number], P[]>} */
  const groups = { review: [], unpaid: [], done: [], rejected: [] };
  for (const p of list) groups[tabOf(p.status)].push(p);
  // the oldest receipt first: it has waited longest
  groups.review.sort((a, b) => String(/** @type {any} */ (a).submittedAt).localeCompare(String(/** @type {any} */ (b).submittedAt)));
  return groups;
}

/** @param {Array<{ amount: number }>} list */
const total = (list) => ({ count: list.length, sum: list.reduce((s, p) => s + p.amount, 0) });

/**
 * The three boxes: waiting for the lawyer; not paid (including «not found»); confirmed this month (site time).
 * @param {Array<{ status: string, amount: number, decidedAt?: string | null }>} list
 * @param {Date} now
 */
export function paymentTotals(list, now) {
  const month = siteDay(now).slice(0, 7);
  return {
    review: total(list.filter((p) => p.status === 'pending')),
    open: total(list.filter((p) => p.status === 'unpaid' || p.status === 'rejected')),
    month: total(list.filter((p) => (p.status === 'confirmed' || p.status === 'paid_no_receipt')
      && p.decidedAt && siteDay(new Date(p.decidedAt)).slice(0, 7) === month)),
    monthIndex: Number(month.slice(5, 7))
  };
}

/**
 * What the client wrote against what is due: 0 — the same, below 0 — less, above 0 — more; null — nothing written.
 * @param {{ amount: number, transferAmount?: number | null }} p
 */
export const amountDiff = (p) => (p.transferAmount == null ? null : p.transferAmount - p.amount);

/**
 * Whole days (site calendar) since the payment appeared, i.e. since the consultation ended.
 * @param {string | Date} since @param {Date} now
 */
export function daysWaiting(since, now) {
  const a = Date.parse(siteDay(new Date(since)));
  const b = Date.parse(siteDay(now));
  return Math.max(0, Math.round((b - a) / 86_400_000));
}
