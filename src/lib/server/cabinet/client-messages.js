// Ready texts for WhatsApp (CabinetCreated and «Отправить ссылку на вход / регистрацию»).
// Texts are in features/consultations/i18n; sending goes only through server/messaging (rule 16).
import { textLang, translate } from '#lib/i18n/translate.js';
import { formatDate, formatTime } from '#lib/logic/format.js';
import { cancelText } from '#lib/logic/cancel-message.js';
import { prepareWhatsapp } from '../messaging/index.js';

/**
 * Room link and code (CabinetCreated). The code is shown once and only to the lawyer.
 * key: 'consultations.message.moved' after «Перенести» (same link, new time and code).
 * @param {{ whatsapp: string, startsAt: string | Date, slug: string, code: string, origin: string, lang: string, key?: string }} c
 */
export function roomMessage({ whatsapp, startsAt, slug, code, origin, lang: wanted, key = 'consultations.message.room' }) {
  const lang = textLang(wanted, key);
  const at = new Date(startsAt);
  const url = `${origin}/room/${slug}`;
  const text = translate(lang, key, { date: formatDate(at, lang), time: formatTime(at, lang), url, code });
  return { ...prepareWhatsapp({ to: whatsapp, text }), roomUrl: url };
}

/**
 * «Отправить ссылку на вход / регистрацию» (owner's decision on question 10): the client logs in with a password,
 * so the message only points to the login and signup pages — no login without a password.
 * @param {{ name: string, whatsapp: string, origin: string, lang: string }} c
 */
export function accountMessage({ name, whatsapp, origin, lang }) {
  const text = translate(lang, 'consultations.message.account', {
    name: name.split(/\s+/)[0] ?? name, loginUrl: `${origin}/login`, signupUrl: `${origin}/signup`
  });
  return prepareWhatsapp({ to: whatsapp, text });
}

/**
 * «Отменить»: the reason (if any) and where to book another time. Same text as the preview in CancelDialog
 * (logic/cancel-message.js), so the lawyer sends what they saw.
 * @param {{ whatsapp: string, startsAt: string | Date, reason: string, origin: string, lang: string }} c
 */
export function cancelMessage({ whatsapp, startsAt, reason, origin, lang }) {
  const text = cancelText(translate, { startsAt, reason, origin, lang });
  return prepareWhatsapp({ to: whatsapp, text });
}
