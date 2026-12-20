// Password rules from ClientSignup / ClientResetNew: at least N characters, letters and digits,
// not like the e-mail. The same check runs on the screen (ticks) and on the server (decides).
import business from '#config/business.js';

export const PASSWORD_RULES = ['length', 'mix', 'notEmail'];

/**
 * @param {string} password
 * @param {string} [email]
 * @returns {{ length: boolean, mix: boolean, notEmail: boolean }}
 */
export function checkPasswordRules(password, email = '') {
  const p = String(password ?? '');
  return {
    length: p.length >= business.passwordMinLength,
    mix: /\p{L}/u.test(p) && /\d/.test(p),
    notEmail: !looksLikeEmail(p, email)
  };
}

/** true if every rule holds. */
export const passwordOk = (password, email) => Object.values(checkPasswordRules(password, email)).every(Boolean);

function looksLikeEmail(password, email) {
  const p = password.toLowerCase();
  const e = String(email).trim().toLowerCase();
  if (!p || !e) return false;
  const local = e.split('@')[0];
  return p === e || p === local || (local.length >= 4 && p.includes(local)) || (p.length >= 4 && e.includes(p));
}
