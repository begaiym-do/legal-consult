// Formatting for people: amounts «4 700», file sizes, Bishkek time. Pure functions, tested.
import business from '#config/business.js';

const LOCALE = { ru: 'ru-RU', ky: 'ky-KG' };

/** «4 700» — thousands separated by a space (as in the mockup). */
export function formatNumber(n) {
  return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** «4 700 сом». */
export function formatMoney(n) {
  return `${formatNumber(n)} ${business.currency}`;
}

/** «1,2 МБ», «340 КБ». units — translated unit names [bytes, KB, MB] (from i18n). */
export function formatFileSize(bytes, lang = 'ru', units = ['B', 'KB', 'MB']) {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  const shown = unit === 0 ? String(value) : value.toLocaleString(LOCALE[lang] ?? LOCALE.ru, { maximumFractionDigits: 1 });
  return `${shown} ${units[unit]}`;
}

/** «583 214» — payment code shown in groups of three. */
export function formatPaymentCode(code) {
  return String(code).replace(/^(\d{3})(\d{3})$/, '$1 $2');
}

/** Time in Bishkek, «15:00». */
export function formatTime(date, lang = 'ru') {
  return new Intl.DateTimeFormat(LOCALE[lang] ?? LOCALE.ru, { hour: '2-digit', minute: '2-digit', timeZone: business.timeZone }).format(date);
}
