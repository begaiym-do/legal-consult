// Requisites (Settings → Реквизиты, the payment page): the purpose with the payment code, what the client
// sees, and what changed between two saved versions (the history). Pure functions, tested.
import site from '#config/site.js';
import { formatPaymentCode } from './format.js';

/**
 * @typedef {{ recipient: string, showBank: boolean, bankName: string, account: string, bik: string, inn: string,
 *   showPhone: boolean, phoneBank: string, phone: string, purpose: string, isExample: boolean }} Requisites
 */

/** The transfer purpose with the client's code: «Оплата консультации, код 583 214». */
export function purposeText(template, code) {
  const tag = site.paymentCodeTag;
  const shown = code ? formatPaymentCode(code) : '';
  return String(template ?? '').split(tag).join(shown).trim();
}

/** «1234 5678 9012 3456» — an account number in groups of four. */
export function groupAccount(account) {
  return String(account ?? '').replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
}

/**
 * What RequisitesCard shows to the client: only the ways the lawyer turned on.
 * With the payment code, also the transfer purpose with that code in it.
 * @param {Requisites} r @param {string} [code]
 * @returns {{ recipient: string, bank?: string, account?: string, phone?: string, phoneBank?: string, purpose?: string }}
 */
export function clientView(r, code) {
  return {
    recipient: r.recipient,
    ...(code && r.purpose ? { purpose: purposeText(r.purpose, code) } : {}),
    ...(r.showBank ? { bank: r.bankName, account: groupAccount(r.account) } : {}),
    ...(r.showPhone ? { phone: r.phone, phoneBank: r.phoneBank } : {})
  };
}

/** Database snapshot (payment_details row or history) → Requisites. Unknown keys are ignored. */
export function fromRow(row) {
  if (!row) return null;
  return {
    recipient: row.recipient_name ?? '',
    // old snapshots (before 2026-12-29) had one «method»
    showBank: row.show_bank ?? row.method === 'bank_account',
    bankName: row.bank_name ?? '',
    account: row.account_number ?? '',
    bik: row.bik ?? '',
    inn: row.inn ?? '',
    showPhone: row.show_phone ?? row.method === 'phone',
    phoneBank: row.phone_bank_name ?? '',
    phone: row.phone ?? '',
    purpose: row.purpose_template ?? '',
    isExample: Boolean(row.is_example)
  };
}

/** Fields of the history, in the order of the page. Labels: RequisitesHistory (most are «requisites.field.<name>»). */
export const HISTORY_FIELDS = /** @type {const} */ ([
  'recipient', 'showBank', 'bankName', 'account', 'bik', 'inn', 'showPhone', 'phoneBank', 'phone', 'purpose'
]);

/**
 * What changed from one saved version to the next. Values stay raw: the page formats them.
 * @param {Requisites | null} before @param {Requisites} after
 * @returns {{ field: typeof HISTORY_FIELDS[number], before: string | boolean, after: string | boolean }[]}
 */
export function changes(before, after) {
  if (!before) return [];
  return HISTORY_FIELDS.filter((f) => before[f] !== after[f]).map((f) => ({ field: f, before: before[f], after: after[f] }));
}
