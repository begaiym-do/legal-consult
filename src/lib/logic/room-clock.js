// Room timer (spec 3.2.5): counted by the SERVER clock, from the lawyer's entry to the end.
// The page gets the server time with the room state and keeps the difference to its own clock,
// so a wrong clock on the phone does not change the timer. Switching the connection does not touch it.

/** Difference between the server clock and this device's clock, ms. */
export function clockOffset(serverNow, deviceNow = Date.now()) {
  const server = new Date(serverNow).getTime();
  return Number.isFinite(server) ? server - deviceNow : 0;
}

/**
 * Milliseconds since the start, by the server clock.
 * @param {string | null} startedAt
 * @param {string | null} [endedAt] when ended, the timer stops there
 */
export function elapsedMs(startedAt, endedAt = null, offset = 0, deviceNow = Date.now()) {
  if (!startedAt) return 0;
  const start = new Date(startedAt).getTime();
  const end = endedAt ? new Date(endedAt).getTime() : deviceNow + offset;
  return Math.max(0, end - start);
}

/** «24:15», «60:00», «62:05» — minutes and seconds, as on the mockup (minutes go past 60). */
export function formatClock(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = String(total % 60).padStart(2, '0');
  return `${String(m).padStart(2, '0')}:${s}`;
}

/** Share of the planned length that has passed, 0…1. */
export function progress(ms, plannedMinutes) {
  if (!plannedMinutes) return 0;
  return Math.min(1, Math.max(0, ms / (plannedMinutes * 60000)));
}

/** Whole minutes left of the planned length (for «Осталось 35 минут из 60»). */
export function minutesLeft(ms, plannedMinutes) {
  return Math.max(0, plannedMinutes - Math.floor(ms / 60000));
}
