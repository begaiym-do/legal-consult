// Takes phone numbers, e-mails and long digit runs (cards, codes, accounts) out of text before it goes to AI
// (spec 4.7.3). The text stays readable: «[номер]», «[почта]», «[цифры]».
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
const PHONE = /\+?\d[\d\s()-]{7,}\d/g;
const DIGITS = /\d{6,}/g;

/** @param {string} text */
export function redact(text) {
  return String(text).replace(EMAIL, '[почта]').replace(PHONE, '[номер]').replace(DIGITS, '[цифры]');
}
