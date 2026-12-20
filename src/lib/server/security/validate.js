// Form checks on the server (zod). A field error is an i18n key; what was typed is sent back
// so the form keeps it (except passwords and codes).
import { z } from 'zod';
import business from '#config/business.js';

export const emailSchema = z.string().trim().max(254).email();

/** «700 123 456» or «+996700123456» → «+996700123456»; null if it is not a Kyrgyz number. */
export function normalizeWhatsapp(value) {
  const digits = String(value ?? '').replace(/\D/g, '');
  const country = business.phoneCountryCode.replace(/\D/g, '');
  const local = digits.startsWith(country) && digits.length === country.length + 9 ? digits.slice(country.length)
    : digits.startsWith('0') && digits.length === 10 ? digits.slice(1) : digits;
  return /^\d{9}$/.test(local) ? `+${country}${local}` : null;
}

/** Exactly N digits (codes from letters, apps and WhatsApp). */
export const codeSchema = (length) => z.string().trim().regex(new RegExp(`^\\d{${length}}$`));

/** Text value of a form field, trimmed and cut to a safe length. */
export function field(form, name, max = 500) {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

/** Password as typed (not trimmed), cut to a safe length. */
export function secretField(form, name) {
  const value = form.get(name);
  return typeof value === 'string' ? value.slice(0, 200) : '';
}

/** Checkbox: present and «on». */
export const checked = (form, name) => form.get(name) === 'on';
