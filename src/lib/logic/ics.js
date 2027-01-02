// «Добавить сроки в календарь» (spec 3.12): a .ics file with one all-day event per step that has a date.
// Plain text by RFC 5545; no library needed.

/** Escapes text for an .ics line. */
function esc(s) {
  return String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Folds a line to 75 octets, as the format asks. */
function fold(line) {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out = [];
  let cur = '';
  for (const ch of line) {
    if (new TextEncoder().encode(cur + ch).length > (out.length ? 74 : 75)) {
      out.push(cur);
      cur = ch;
    } else cur += ch;
  }
  out.push(cur);
  return out.join('\r\n ');
}

const day = (d) => d.replaceAll('-', '');
const next = (d) => {
  const x = new Date(`${d}T00:00:00Z`);
  x.setUTCDate(x.getUTCDate() + 1);
  return x.toISOString().slice(0, 10);
};

/**
 * @param {{ uid: string, title: string, steps: Array<{ title: string, note?: string, due: string | null }>, now?: Date }} o
 * @returns {string | null} null when no step has a date
 */
export function stepsCalendar({ uid, title, steps, now = new Date() }) {
  const dated = steps.filter((s) => s.due);
  if (!dated.length) return null;
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//pravovaya-zashchita//summary//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  dated.forEach((s, i) => {
    lines.push('BEGIN:VEVENT', `UID:${uid}-${i + 1}`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day(/** @type {string} */ (s.due))}`, `DTEND;VALUE=DATE:${day(next(/** @type {string} */ (s.due)))}`,
      `SUMMARY:${esc(s.title)}`, `DESCRIPTION:${esc([s.note, title].filter(Boolean).join('\n'))}`, 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
