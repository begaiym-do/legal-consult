// Settings → Реквизиты: checks what the lawyer sends. Error codes are i18n keys «requisites.error.*»,
// with the field they belong to. The database checks again (payment_details, RLS with a fresh code).
import { z } from 'zod';
import business from '#config/business.js';
import site from '#config/site.js';

const digits = (s) => String(s ?? '').replace(/[\s-]/g, '');
const text = (max) => z.string().trim().max(max);

const schema = z.object({
  recipient: z.string().trim().min(2, 'recipient').max(120, 'recipient'),
  showBank: z.boolean(),
  bankName: text(120),
  account: z.string().transform(digits),
  bik: z.string().transform(digits),
  inn: z.string().transform(digits),
  showPhone: z.boolean(),
  phoneBank: text(120),
  phone: z.string().transform(digits),
  purpose: z.string().trim().min(1, 'purpose').max(200, 'purpose')
}).superRefine((d, ctx) => {
  const bad = (field) => ctx.addIssue({ code: 'custom', message: field, path: [field] });
  if (!d.showBank && !d.showPhone) bad('ways');
  if (d.showBank && !d.bankName) bad('bankName');
  if ((d.showBank || d.account) && !/^\d{10,20}$/.test(d.account)) bad('account');
  if (d.bik && !/^\d{6}$/.test(d.bik)) bad('bik');
  if (d.inn && !/^\d{14}$/.test(d.inn)) bad('inn');
  if ((d.showPhone || d.phone) && !new RegExp(`^\\${business.phoneCountryCode}\\d{9}$`).test(d.phone)) bad('phone');
  if (!d.purpose.includes(site.paymentCodeTag)) bad('purposeTag');
});

/**
 * @param {string} raw JSON from the form
 * @returns {{ ok: true, requisites: z.infer<typeof schema> } | { ok: false, field: string }}
 */
export function parseRequisites(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, field: 'form' };
  }
  const r = schema.safeParse(data);
  if (r.success) return { ok: true, requisites: r.data };
  return { ok: false, field: String(r.error.issues[0]?.message ?? 'form') };
}

/** Requisites → payment_details row (empty optional fields are stored as null). */
export function toRow(r) {
  const orNull = (v) => (v ? v : null);
  return {
    id: true, recipient_name: r.recipient, show_bank: r.showBank, bank_name: orNull(r.bankName), account_number: orNull(r.account),
    bik: orNull(r.bik), inn: orNull(r.inn), show_phone: r.showPhone, phone_bank_name: orNull(r.phoneBank), phone: orNull(r.phone),
    purpose_template: r.purpose, is_example: false
  };
}
