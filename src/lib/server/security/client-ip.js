// The visitor's IP address, only as a salted hash (spec 4.4): the address itself is never stored.
import { keyedHash } from './secret.js';

/**
 * @param {{ getClientAddress: () => string }} event
 * @returns {string} 32 hex characters
 */
export function ipHash(event) {
  let address = 'unknown';
  try {
    address = event.getClientAddress();
  } catch {
    // local preview without an address
  }
  return keyedHash('ip-salt', address).slice(0, 32);
}
