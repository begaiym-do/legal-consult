// Ready texts for WhatsApp (CabinetCreated and «Отправить ссылку на вход / регистрацию»).
// Texts are in features/consultations/i18n; sending goes only through server/messaging (rule 16).
import { translate } from '#lib/i18n/translate.js';
import { formatDate, formatTime } from '#lib/logic/format.js';
import { prepareWhatsapp } from '../messaging/index.js';

/**
 * Room link and code (CabinetCreated). The code is shown once and only to the lawyer.
 * @param {{ whatsapp: string, startsAt: string | Date, slug: string, code: string, origin: string, lang: string }} c
 */
export function roomMessage({ whatsapp, startsAt, slug, code, origin, lang }) {
  const at = new Date(startsAt);
  const url = `${origin}/room/${slug}`;
  const text = translate(lang, 'consultations.message.room', { date: formatDate(at, lang), time: formatTime(at, lang), url, code });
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
