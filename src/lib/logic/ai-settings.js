// Settings → AI (stage 13): what the lawyer types is checked here, and the features are put in groups.
// The database checks the same limits again.

export const GROUPS = /** @type {const} */ (['client', 'cabinet', 'room', 'after']);
export const MAX_BUDGET_USD = 100000;
export const MAX_DAYS = 3650;

/**
 * «20», «7,5», «0» → dollars with cents. Empty = 0 (AI is not called).
 * @param {string} raw @returns {{ ok: true, value: number } | { ok: false }}
 */
export function parseBudget(raw) {
  const s = String(raw ?? '').trim().replace(/\s/g, '').replace(',', '.');
  if (!s) return { ok: true, value: 0 };
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(s)) return { ok: false };
  const value = Number(s);
  return value <= MAX_BUDGET_USD ? { ok: true, value } : { ok: false };
}

/**
 * Days to keep. Empty = keep until deleted (null), only where that is allowed.
 * @param {string} raw @param {boolean} emptyAllowed
 * @returns {{ ok: true, value: number | null } | { ok: false }}
 */
export function parseDays(raw, emptyAllowed) {
  const s = String(raw ?? '').trim();
  if (!s) return emptyAllowed ? { ok: true, value: null } : { ok: false };
  if (!/^\d{1,4}$/.test(s)) return { ok: false };
  const value = Number(s);
  return value >= 1 && value <= MAX_DAYS ? { ok: true, value } : { ok: false };
}

/**
 * The features in the order of the page's groups.
 * @template {{ id: string, group: string }} F
 * @param {F[]} features @returns {Array<{ group: string, items: F[] }>}
 */
export function groupFeatures(features) {
  return GROUPS.map((group) => ({ group, items: features.filter((f) => f.group === group) })).filter((g) => g.items.length);
}

/** Share of the budget spent, 0…1 (for the bar). */
export function spentShare(spent, budget) {
  if (!(budget > 0)) return spent > 0 ? 1 : 0;
  return Math.min(1, Math.max(0, spent / budget));
}
