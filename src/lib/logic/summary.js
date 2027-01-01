// Rules of the consultation summary shared by the server and the pages (spec 3.12):
// dates of steps, the client's name in the draft, [пропуски] in a document, steps from the form.

export const MAX_STEPS = 8;
export const NAME_GAP = '[имя клиента]';

/** A real calendar day «YYYY-MM-DD». @param {unknown} v */
export function validDay(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/** The site puts the client's name into the draft (the name never goes to the AI). */
export function fillName(text, name) {
  return name ? String(text ?? '').split(NAME_GAP).join(name) : String(text ?? '');
}

/**
 * A document split into plain text and [пропуски] (shown in violet).
 * @param {string} text @returns {Array<{ gap: boolean, text: string }>}
 */
export function documentParts(text) {
  const out = [];
  let last = 0;
  for (const m of String(text ?? '').matchAll(/\[[^\[\]\n]{1,80}\]/g)) {
    if (m.index > last) out.push({ gap: false, text: text.slice(last, m.index) });
    out.push({ gap: true, text: m[0] });
    last = m.index + m[0].length;
  }
  if (last < String(text ?? '').length) out.push({ gap: false, text: text.slice(last) });
  return out;
}

/**
 * Steps from the «Итоги» form: step_title, step_note, step_due, step_when repeated in order. Empty titles are dropped.
 * @param {FormData} form
 */
export function stepsFromForm(form) {
  const all = (k) => form.getAll(k).map((v) => String(v ?? ''));
  const titles = all('step_title');
  const notes = all('step_note');
  const dues = all('step_due');
  const whens = all('step_when');
  return titles.map((t, i) => ({
    title: t.trim().slice(0, 160),
    note: (notes[i] ?? '').trim().slice(0, 300),
    due: validDay(dues[i]) ? dues[i] : null,
    when: (whens[i] ?? '').trim().slice(0, 40) || null
  })).filter((s) => s.title).slice(0, MAX_STEPS);
}
