// Money of a consultation (spec 3.4): price × FULL minutes, rounded down. The database counts the final
// amount itself (end_consultation); this file shows the same number in the room while the timer runs.
import business from '#config/business.js';

/** Full minutes in a span of milliseconds: 47 min 59 s → 47. */
export function fullMinutes(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return 0;
  return Math.floor(ms / 60000);
}

/** Amount for a span, som. */
export function costFor(ms, pricePerMinute = business.pricePerMinute) {
  return fullMinutes(ms) * pricePerMinute;
}
