// Splits a phrase into pieces so the words the AI marked («28 ноября», «36 000 сом») can be highlighted.
// Only exact words of the phrase are highlighted; an agreement has no words and becomes a label only.

/**
 * @param {string} text
 * @param {Array<{ kind: string, text: string }>} marks
 * @returns {Array<{ text: string, kind: string | null }>}
 */
export function markedParts(text, marks = []) {
  /** @type {Array<{ at: number, end: number, kind: string }>} */
  const spans = [];
  for (const m of marks) {
    if (!m.text) continue;
    const at = text.indexOf(m.text);
    if (at < 0 || spans.some((s) => at < s.end && at + m.text.length > s.at)) continue;
    spans.push({ at, end: at + m.text.length, kind: m.kind });
  }
  spans.sort((a, b) => a.at - b.at);
  const parts = [];
  let i = 0;
  for (const s of spans) {
    if (s.at > i) parts.push({ text: text.slice(i, s.at), kind: null });
    parts.push({ text: text.slice(s.at, s.end), kind: s.kind });
    i = s.end;
  }
  if (i < text.length || !parts.length) parts.push({ text: text.slice(i), kind: null });
  return parts;
}

/** The labels after a phrase: each kind once, in the order date · amount · agreed. */
export function markKinds(marks = []) {
  return ['date', 'amount', 'agreed'].filter((k) => marks.some((m) => m.kind === k));
}
