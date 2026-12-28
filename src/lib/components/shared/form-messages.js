// What to show for an answer of the server (codes from server/auth/*): tone of the block and its texts.
// One place for all login, signup, reset and room code screens.
import business from '#config/business.js';
import { formatTime } from '#lib/logic/format.js';

/**
 * @param {string} code
 * @param {Record<string, any>} params
 * @param {{ t: (k: string, p?: object) => string, tp: (k: string, n: number, p?: object) => string, lang: () => string }} i18n
 * @param {'login' | 'code' | 'room' | 'lawyer'} [context] lawyer: codes from Google Authenticator
 * @returns {{ tone: 'danger' | 'warn', title?: string, text: string } | null}
 */
export function authMessage(code, params = {}, { t, tp, lang }, context = 'login') {
  const time = params.until ? formatTime(new Date(params.until), lang()) : '';
  const attempts = Number.isInteger(params.attemptsLeft) ? tp('auth.attemptsLeft', params.attemptsLeft) : '';
  switch (code) {
    case 'WRONG_PASSWORD':
      return { tone: 'danger', title: t('auth.error.wrongPassword.title'), text: t('auth.error.wrongPassword.text', { attempts }) };
    case 'LOCKED':
      if (context === 'room') return { tone: 'warn', text: t('db.error.LOCKED', { until: time }) };
      return { tone: 'warn', title: t('auth.error.locked.title'), text: t('auth.error.locked.text', { time, min: business.passwordLockMinutes }) };
    case 'TOO_MANY':
      return { tone: 'warn', text: t('auth.error.tooMany', { time }) };
    case 'WRONG_CODE':
      if (context === 'room') return { tone: 'danger', text: t('room.code.wrong') };
      if (context === 'lawyer') return { tone: 'danger', text: t('lawyer.error.wrongCode') };
      return { tone: 'danger', text: t('auth.error.wrongCode', { attempts }) };
    case 'WRONG_CODE_FORMAT':
      if (context === 'lawyer') return { tone: 'danger', text: t('lawyer.error.wrongCode') };
      return { tone: 'danger', text: context === 'room' ? t('room.code.wrong') : t('auth.error.codeFormat') };
    case 'TOO_MANY_CODES':
      return { tone: 'warn', text: t('lawyer.error.tooManyCodes', { time }) };
    case 'LAST_DEVICE':
      return { tone: 'warn', text: t('lawyer.error.lastDevice') };
    case 'TOO_MANY_DEVICES':
      return { tone: 'warn', text: t('lawyer.error.tooManyDevices', { max: params.max ?? '' }) };
    case 'ENROLL_FAILED':
    case 'REMOVE_FAILED':
    case 'UPDATE_FAILED':
      return { tone: 'danger', text: t('lawyer.error.failed') };
    case 'CODE_EXPIRED':
    case 'TOO_OFTEN':
    case 'LINK_INVALID':
    case 'NOT_FOUND':
    case 'UNAVAILABLE':
    case 'BAD_INPUT':
    case 'FORBIDDEN':
    case 'SETTINGS_MISSING':
    case 'SLOT_TAKEN':
    case 'TOO_SOON':
    case 'TOO_FAR':
    case 'OUTSIDE_SCHEDULE':
    case 'DAY_OFF':
    case 'PROBLEM_REQUIRED':
    case 'PROBLEM_TOO_LONG':
    case 'AGREEMENT_REQUIRED':
    case 'BOOKING_LOCKED':
      return { tone: code === 'TOO_OFTEN' ? 'warn' : 'danger', text: t(`db.error.${code}`) };
    case 'STEP_EXPIRED':
      return { tone: 'warn', text: t('auth.error.stepExpired') };
    case 'MAIL':
      return { tone: 'danger', text: t('auth.error.mail') };
    case 'FIELDS':
      return { tone: 'danger', text: t('auth.error.fields', { count: params.count ?? 1 }) };
    case undefined:
    case null:
    case '':
      return null;
    default:
      return { tone: 'danger', text: t('error.generic') };
  }
}
