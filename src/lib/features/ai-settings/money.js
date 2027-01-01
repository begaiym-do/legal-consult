// «0,21 $», «20 $» — dollars as Claude bills them, in the language of the page.
import { localeFor } from '#lib/logic/format.js';

/** @param {number} usd @param {string} lang */
export function formatUsd(usd, lang) {
  const whole = Number.isInteger(usd);
  const n = new Intl.NumberFormat(localeFor(lang), { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 }).format(usd);
  return `${n} $`;
}
