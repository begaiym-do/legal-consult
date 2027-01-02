// Personal cabinet of the client: what the top banner says and the label of each consultation.
// Booking is closed while any payment is not settled (same rule as can_book in the database).

const OPEN_PAYMENT = ['unpaid', 'rejected'];

const AHEAD = ['scheduled', 'waiting', 'live'];

/** A consultation that has not happened yet (not ended, not cancelled). */
export const isAhead = (/** @type {{ status: string }} */ c) => AHEAD.includes(c.status);

/**
 * @param {{ status?: string, payment: null | { status: string } }[]} list
 * @returns {'pending' | 'pay' | 'booked' | 'open'} booked: «Вы записаны на …» (sketch A)
 */
export function accountBanner(list) {
  const statuses = list.map((c) => c.payment?.status).filter(Boolean);
  if (statuses.some((s) => OPEN_PAYMENT.includes(String(s)))) return 'pay';
  if (statuses.includes('pending')) return 'pending';
  if (list.some((c) => isAhead({ status: String(c.status) }))) return 'booked';
  return 'open';
}

/** The nearest consultation ahead, for «Вы записаны на …». The list is newest first. */
export function nextOf(list) {
  return [...list].reverse().find((c) => isAhead(c)) ?? null;
}

/** The payment that the «pending» banner speaks about: the oldest one on check. */
export function pendingOf(list) {
  return [...list].reverse().find((c) => c.payment?.status === 'pending') ?? null;
}

/**
 * Label of one consultation: an i18n key part and the tone of the chip.
 * @param {{ status: string, payment: null | { status: string } }} c
 * @returns {{ key: string, tone: 'ok' | 'warn' | 'danger' | 'info' | 'done' }}
 */
export function consultationLabel(c) {
  if (c.status === 'cancelled') return { key: 'cancelled', tone: 'done' };
  const p = c.payment?.status;
  if (p === 'confirmed' || p === 'paid_no_receipt') return { key: 'paid', tone: 'ok' };
  if (p === 'pending') return { key: 'pending', tone: 'warn' };
  if (p === 'rejected') return { key: 'rejected', tone: 'danger' };
  if (p === 'unpaid') return { key: 'unpaid', tone: 'warn' };
  return { key: 'upcoming', tone: 'info' };
}
