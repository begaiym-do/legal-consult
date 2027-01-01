// Client names never go to the AI (stage 12, approved sketch): in what the AI reads each client is «Клиент N»,
// and the site puts the names back into the answer. Numbers follow the client id, so they stay the same
// between questions of one conversation.

const L = '\\p{L}';
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @param {Array<{ id: string, name: string }>} clients
 * @returns {Array<{ id: string, name: string, n: number, alias: string }>}
 */
export function aliasMap(clients) {
  const unique = [...new Map(clients.filter((c) => c?.id).map((c) => [c.id, c])).values()];
  return unique.sort((a, b) => a.id.localeCompare(b.id)).map((c, i) => ({ id: c.id, name: String(c.name ?? ''), n: i + 1, alias: `Клиент ${i + 1}` }));
}

/**
 * The patterns of one name: the whole name, then the first name with Russian endings («Тимура», «Тимуру»).
 * @param {string} name
 */
function patterns(name) {
  const full = name.trim();
  const first = full.split(/\s+/)[0] ?? '';
  const out = [];
  if (full.length >= 2) out.push(new RegExp(`(?<!${L})${escape(full)}(?!${L})`, 'giu'));
  if (first.length >= 3) {
    const stem = first.replace(/[аяйьеоыиАЯЙЬЕОЫИ]$/u, '');
    out.push(new RegExp(`(?<!${L})${escape(stem)}${L}{0,3}(?!${L})`, 'giu'));
  }
  return out;
}

/**
 * Replaces the clients' names in a text with their aliases.
 * @param {string} text @param {ReturnType<typeof aliasMap>} map
 */
export function hideNames(text, map) {
  let out = String(text ?? '');
  // longer names first: «Айгуль Сыдыкова» before «Айгуль»
  for (const c of [...map].sort((a, b) => b.name.length - a.name.length)) {
    for (const re of patterns(c.name)) out = out.replace(re, c.alias);
  }
  return out;
}

/**
 * Puts the names back: «Клиент 2», «Клиенту 2», «Клиента 2» → the name of client 2.
 * @param {string} text @param {ReturnType<typeof aliasMap>} map
 */
export function showNames(text, map) {
  return String(text ?? '').replace(/Клиент\p{L}{0,3}\s+(\d+)/gu, (m, n) => map.find((c) => c.n === Number(n))?.name || m);
}

/** @param {string} alias «Клиент 2» @param {ReturnType<typeof aliasMap>} map */
export function clientOf(alias, map) {
  const n = Number(String(alias ?? '').match(/(\d+)/)?.[1]);
  return map.find((c) => c.n === n) ?? null;
}
