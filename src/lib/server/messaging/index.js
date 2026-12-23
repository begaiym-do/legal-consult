// The only way pages send messages to clients (rule 16). Now: a wa.me link the lawyer opens (wa-link.js).
// Automatic sending later replaces the provider here; pages stay as they are.
import { waLink } from './wa-link.js';

/**
 * Prepares a WhatsApp message to a client.
 * @param {{ to: string, text: string }} message
 */
export function prepareWhatsapp({ to, text }) {
  return waLink(to, text);
}
