// Letters (Resend, spec 2). Templates: email-templates/*.html, texts: email-templates/i18n (mail.*),
// colours: styles/tokens.css. Without RESEND_API_KEY letters are not sent: in development the letter is
// written to the server log instead, so the login can be checked; elsewhere sending fails with MailError.
import { dev } from '$app/env';
import { MAIL_FROM, RESEND_API_KEY } from '$app/env/private';
import site from '#config/site.js';
import { substitute } from '#lib/i18n/substitute.js';
import { TODO_KY } from '#lib/i18n/translate.js';
import mailRu from './email-templates/i18n/ru.json';
import mailKy from './email-templates/i18n/ky.json';
import tokensCss from '../../styles/tokens.css?raw';
import codeTemplate from './email-templates/code.html?raw';
import linkTemplate from './email-templates/link.html?raw';

/** @type {Record<string, Record<string, string>>} */
const mailTexts = { ru: mailRu, ky: mailKy };

/** A text of a letter by key; no Kyrgyz text yet — Russian. Returns the key itself when there is no text. */
function translate(lang, key, params) {
  let value = mailTexts[lang]?.[key];
  if (value === undefined || value.startsWith(TODO_KY)) value = mailTexts.ru[key];
  return value === undefined ? key : substitute(value, lang, params);
}

const RESEND_URL = 'https://api.resend.com/emails';
const templates = { code: codeTemplate, link: linkTemplate };

export class MailError extends Error {
  constructor(reason = 'unavailable') {
    super(`mail: ${reason}`);
    this.name = 'MailError';
  }
}

/** Raw colour values of tokens.css, e.g. { 'bk-bg': '#F5EFE4' }. */
export const colours = Object.fromEntries(
  [...tokensCss.matchAll(/--([a-z0-9-]+):\s*(#[0-9A-Fa-f]{3,8})\s*;/g)].map(([, name, value]) => [name, value])
);

const escapeHtml = (v) =>
  String(v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

/** Fills {{slots}} of a template; values are escaped; {{c.name}} are colours. */
export function fill(template, values) {
  return template
    .replace(/<!--[\s\S]*?-->\s*/, '')
    .replace(/\{\{\s*c\.([a-z0-9-]+)\s*\}\}/g, (_, name) => colours[name] ?? '')
    .replace(/\{\{\s*([a-zA-Z]+)\s*\}\}/g, (_, name) => escapeHtml(values[name] ?? ''));
}

/** «481927» → «481 927» (as in LoginCodeEmail). */
export const spacedCode = (code) => String(code).replace(/^(\d{3})(\d+)$/, '$1 $2');

/** A letter that has no own text for a slot borrows it from its neighbour; the subject repeats the title. */
const borrowFrom = { signupCode: 'loginCode', lawyerReset: 'reset', emailChangeCode: 'loginCode', passwordChangeCode: 'loginCode' };

function letterText(lang, kind, key, params) {
  for (const k of [kind, borrowFrom[kind]].filter(Boolean)) {
    for (const slot of key === 'subject' ? ['subject', 'title'] : [key]) {
      const id = `mail.${k}.${slot}`;
      const text = translate(lang, id, params);
      if (text !== id) return text;
    }
  }
  return '';
}

/**
 * Builds a letter. kind: which text set (mail.<kind>.*); layout: 'code' or 'link'.
 * @param {{ kind: string, layout: 'code' | 'link', lang: string, params: Record<string, string | number> }} letter
 */
export function buildLetter({ kind, layout, lang, params }) {
  const t = (key) => letterText(lang, kind, key, params);
  const values = {
    lang, siteName: site.name[lang] ?? site.name.ru, subject: t('subject'), title: t('title'), lead: t('lead'),
    validity: t('validity'), warning: layout === 'code' ? t('warning') : '', footer: t('footer'),
    button: layout === 'link' ? t('button') : '', code: params.code ? spacedCode(params.code) : '', url: params.url ?? ''
  };
  const html = fill(templates[layout], values);
  const text = [values.title, values.lead, values.code || values.url, values.validity, values.warning, values.footer]
    .filter(Boolean).join('\n\n');
  return { subject: values.subject, html, text };
}

/**
 * Sends a letter. Throws MailError when it cannot be sent.
 * @param {{ to: string, kind: string, layout: 'code' | 'link', lang: string, params: Record<string, string | number> }} letter
 * @param {typeof fetch} [fetcher]
 */
export async function sendLetter({ to, ...letter }, fetcher = fetch) {
  await sendMail({ to, lang: letter.lang, ...buildLetter(letter) }, fetcher);
}

/** Text of a letter by key (mail.*), for letters built elsewhere (the receipt to the lawyer). */
export const mailText = translate;

/**
 * Sends a ready letter, with files if any (content: base64). Throws MailError when it cannot be sent.
 * @param {{ to: string, lang: string, subject: string, html: string, text: string,
 *   attachments?: { filename: string, content: string }[] }} mail
 * @param {typeof fetch} [fetcher]
 */
export async function sendMail({ to, lang, subject, html, text, attachments }, fetcher = fetch) {
  if (!RESEND_API_KEY || !MAIL_FROM) {
    if (dev) {
      console.info(`[mail · dev, not sent] to ${to}\n${subject}\n\n${text}\n`);
      return;
    }
    throw new MailError('not configured');
  }
  const from = `${translate(lang, 'mail.fromName')} <${MAIL_FROM}>`;
  let response;
  try {
    response = await fetcher(RESEND_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject, html, text, ...(attachments?.length ? { attachments } : {}) })
    });
  } catch {
    throw new MailError('network');
  }
  if (!response.ok) throw new MailError(`status ${response.status}`);
}
