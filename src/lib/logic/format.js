// Formatting for people: amounts «4 700», file sizes, Bishkek time. Pure functions, tested.
import business from '#config/business.js';

const LOCALE = { ru: 'ru-RU', ky: 'ky-KG' };

/**
 * The locale for dates and numbers. Some browsers (Chrome on a computer among them) have no Kyrgyz
 * dates and would show English ones («December 28, 02:00 PM»): then Russian is used instead.
 * @param {string} lang
 * @param {(l: string[]) => string[]} [supported]
 */
export function localeFor(lang, supported = (l) => Intl.DateTimeFormat.supportedLocalesOf(l)) {
  const wanted = LOCALE[lang] ?? LOCALE.ru;
  return wanted === LOCALE.ru || supported([wanted]).length ? wanted : LOCALE.ru;
}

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
  const shown = unit === 0 ? String(value) : value.toLocaleString(localeFor(lang), { maximumFractionDigits: 1 });
  return `${shown} ${units[unit]}`;
}

/** «583 214» — payment code shown in groups of three. */
export function formatPaymentCode(code) {
  return String(code).replace(/^(\d{3})(\d{3})$/, '$1 $2');
}

/** Time in Bishkek, «15:00». */
export function formatTime(date, lang = 'ru') {
  return new Intl.DateTimeFormat(localeFor(lang), { hour: '2-digit', minute: '2-digit', timeZone: business.timeZone }).format(date);
}

/** «7 дек» in Bishkek (short lists: Payments). */
export function formatShortDate(date, lang = 'ru') {
  return new Intl.DateTimeFormat(localeFor(lang), { day: 'numeric', month: 'short', timeZone: business.timeZone }).format(date).replace(/\.$/, '');
}

/** Calendar day in Bishkek as «2026-12-21» — to compare days. */
function dayKey(date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: business.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

/** «21 декабря» in Bishkek. */
export function formatDate(date, lang = 'ru') {
  return new Intl.DateTimeFormat(localeFor(lang), { day: 'numeric', month: 'long', timeZone: business.timeZone }).format(date);
}

/**
 * Which day a moment falls on, from Bishkek's point of view: 'today', 'tomorrow' or null (another day).
 * @param {Date} date
 * @param {Date} [now]
 */
export function relativeDay(date, now = new Date()) {
  const day = dayKey(date);
  if (day === dayKey(now)) return 'today';
  if (day === dayKey(new Date(now.getTime() + 24 * 3600 * 1000))) return 'tomorrow';
  return null;
}

/** «НТ» from «Нурбек Токтакунов». */
export function initials(name) {
  return String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

/** «+996 555 123 456» from «+996555123456»; anything else stays as it is. */
export function formatPhone(phone) {
  return String(phone).replace(/^\+(\d{3})(\d{3})(\d{3})(\d{3})$/, '+$1 $2 $3 $4');
}

/** «07.12.2026» from «2026-12-07» (transfer date, as in the mockup). */
export function formatNumericDate(day) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(day ?? ''));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : String(day ?? '');
}
