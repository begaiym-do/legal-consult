// Site protection: external origins for CSP, Permissions-Policy, rate limits.
// Edited by the developer (Claude Code). A new external service = a new origin here (rule 17 in CLAUDE.md).

/**
 * External origins the browser may load.
 * Anything not listed here is blocked by the Content-Security-Policy.
 */
export const externalOrigins = {
  supabase: ['https://*.supabase.co', 'wss://*.supabase.co'],
  // Daily serves its call program and media signalling from dailywebrtc.net / .com, not only daily.co
  daily: ['https://*.daily.co', 'wss://*.daily.co', 'https://*.dailywebrtc.net', 'wss://*.dailywebrtc.net', 'https://*.dailywebrtc.com', 'wss://*.dailywebrtc.com'],
  whereby: ['https://*.whereby.com'],
  googleDocs: ['https://docs.google.com'],
  googleFontsCss: ['https://fonts.googleapis.com'],
  googleFontsFiles: ['https://fonts.gstatic.com'],
  // Speech recognition service is chosen in stage 7
  speech: []
};

/** Server-to-server APIs (never loaded by the browser). Keys are in DAILY_API_KEY / WHEREBY_API_KEY. */
export const serverApis = {
  daily: 'https://api.daily.co/v1',
  whereby: 'https://api.whereby.dev/v1'
};

/** Links the lawyer opens from the cabinet (not loaded by the site itself, so not in the CSP). */
export const externalLinks = {
  authenticatorIos: 'https://apps.apple.com/app/google-authenticator/id388497605',
  authenticatorAndroid: 'https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2',
  // WhatsApp message with ready text: the number and ?text= are added by server/messaging/wa-link.js
  whatsapp: 'https://wa.me/',
  // Ministry of Justice legal database: «Искать в ЦБД Минюста» and the only allowed host of law cards
  minjust: 'https://cbd.minjust.gov.kg/'
};

const o = externalOrigins;
const https = (list) => list.filter((u) => u.startsWith('https://'));

/** CSP directives. SvelteKit adds nonces to its own scripts and styles. */
export const cspDirectives = {
  'default-src': ['self'],
  'script-src': ['self', ...https(o.daily)],
  'style-src': ['self', ...o.googleFontsCss],
  // style="" attributes (needed by the video service and Svelte transitions)
  'style-src-attr': ['unsafe-inline'],
  'font-src': ['self', ...o.googleFontsFiles],
  'img-src': ['self', 'data:', 'blob:', ...https(o.supabase)],
  'media-src': ['self', 'blob:'],
  'connect-src': ['self', ...o.supabase, ...o.daily, ...o.whereby, ...o.speech],
  'frame-src': [...https(o.daily), ...https(o.whereby), ...o.googleDocs],
  'worker-src': ['self', 'blob:'],
  'object-src': ['none'],
  'base-uri': ['self'],
  'form-action': ['self'],
  'frame-ancestors': ['none'],
  'upgrade-insecure-requests': true
};

/** Pages that need camera and microphone (room and speech test). */
export const mediaPaths = [/^\/room\//, /^\/cabinet\/consultations\/[^/]+\/room/, /^\/cabinet\/settings\/connection/, /^\/dev\/speech-test/];

/** Pages with personal data: the browser must not cache them. */
export const noStorePaths = [/^\/cabinet/, /^\/account/, /^\/pay\//, /^\/room\//];

/**
 * Paths that accept unsafe methods without an Origin header (server-to-server calls).
 * None for now: cron calls the site with GET.
 */
export const originCheckExceptions = [];

/**
 * Rate limits (spec 4.4). max — how many times, seconds — within what window.
 * These are proposals and may be changed.
 */
export const rateLimits = {
  clientPasswordPerEmail: { max: 5, seconds: 15 * 60 },
  clientPasswordPerIp: { max: 20, seconds: 60 * 60 },
  emailCodeResendPerEmail: { max: 5, seconds: 60 * 60 },
  signupPerIp: { max: 5, seconds: 60 * 60 },
  resetPerEmail: { max: 3, seconds: 60 * 60 },
  resetPerIp: { max: 10, seconds: 60 * 60 },
  lawyerPassword: { max: 5, seconds: 15 * 60 },
  // Codes from Google Authenticator: login, new device, repeated code (proposal, not in spec 4.4)
  lawyerCode: { max: 5, seconds: 15 * 60 },
  bookingPerPhone: { max: 5, seconds: 24 * 60 * 60 },
  bookingPerIp: { max: 20, seconds: 24 * 60 * 60 },
  aiClientPerItem: { max: 5, seconds: 24 * 60 * 60 },
  aiClientPerIp: { max: 30, seconds: 24 * 60 * 60 },
  uploadsPerClient: { max: 20, seconds: 24 * 60 * 60 },
  // receipt uploads on the payment page (each try asks for an upload link)
  receiptUploadsPerClient: { max: 20, seconds: 24 * 60 * 60 },
  // questions to the lawyer's assistant a day (stage 12)
  aiLawyerAssistant: { max: 80, seconds: 24 * 60 * 60 }
};
