// WhatsApp without automatic sending (spec 3.5): the site prepares the text and a wa.me link,
// the lawyer presses «Send» in WhatsApp. The address comes from config/security.js.
import { externalLinks } from '#config/security.js';

/**
 * @param {string} phone +996XXXXXXXXX
 * @param {string} text
 * @returns {{ kind: 'link', url: string, text: string }}
 */
export function waLink(phone, text) {
  const digits = String(phone).replace(/\D/g, '');
  return { kind: 'link', url: `${externalLinks.whatsapp}${digits}?text=${encodeURIComponent(text)}`, text };
}
