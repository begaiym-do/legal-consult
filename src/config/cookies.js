// Cookie registry (spec 4.2). The site sets ONLY cookies listed here.
// The «Cookies» section of /privacy is built from this list automatically.
// A new cookie = a new entry here (rule 17 in CLAUDE.md). Texts are for the lawyer to review.

/** @typedef {'necessary' | 'analytics'} CookieCategory */

export const cookieRegistry = [
  {
    name: '__Host-pz_session',
    category: 'necessary',
    purpose: {
      ru: 'Вход клиента после кода из письма или кода комнаты. В cookie — случайный токен, на сервере хранится только его отпечаток.',
      ky: 'TODO-KY'
    },
    duration: { ru: '30 дней с последнего визита', ky: 'TODO-KY' },
    maxAgeSeconds: 30 * 24 * 60 * 60,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/'
  },
  {
    name: 'sb-<проект>-auth-token',
    // Supabase may split this cookie into chunks: .0, .1
    pattern: /^sb-[a-z0-9]+-auth-token(\.\d+)?$/,
    category: 'necessary',
    purpose: { ru: 'Вход юриста в кабинет.', ky: 'TODO-KY' },
    duration: {
      ru: '30 дней с галочкой «Не спрашивать код на этом устройстве», иначе до закрытия браузера',
      ky: 'TODO-KY'
    },
    maxAgeSeconds: 30 * 24 * 60 * 60,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/'
  },
  {
    name: '__Host-pz_lawyer_keep',
    category: 'necessary',
    purpose: {
      ru: 'Отметка «Не спрашивать код на этом устройстве 30 дней» для входа юриста. Внутри только «1».',
      ky: 'TODO-KY'
    },
    duration: { ru: '30 дней', ky: 'TODO-KY' },
    maxAgeSeconds: 30 * 24 * 60 * 60,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/'
  },
  {
    name: 'pz_lang',
    category: 'necessary',
    purpose: { ru: 'Язык сайта: русский или кыргызский.', ky: 'TODO-KY' },
    duration: { ru: '1 год', ky: 'TODO-KY' },
    maxAgeSeconds: 365 * 24 * 60 * 60,
    httpOnly: false,
    secure: true,
    sameSite: 'lax',
    path: '/'
  }
];

/** Find a registry entry by cookie name (including the Supabase pattern). */
export function findCookie(name) {
  return cookieRegistry.find((c) => c.name === name || (c.pattern && c.pattern.test(name))) ?? null;
}

/** true if any cookie is not «necessary» — then the notice offers a choice. */
export function needsConsentChoice() {
  return cookieRegistry.some((c) => c.category !== 'necessary');
}
