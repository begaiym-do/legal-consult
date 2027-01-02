// Client access functions of the database (migration 001000, room code 000800). Server only, secret key.
// Functions that answer {ok: false, …} throw a DbError: its code and params (attemptsLeft, until…) explain why.
import business from '#config/business.js';
import { rpc, serverDb } from './connection.js';

const db = () => serverDb();

export const signup = (name, whatsapp, email, passwordHash) =>
  rpc(db(), 'client_signup', { p_name: name, p_whatsapp: whatsapp, p_email: email, p_password_hash: passwordHash });

/** @returns {Promise<{ clientId: string, passwordHash: string, verified: boolean, lockedUntil: string | null } | null>} */
export const loginLookup = (email) => rpc(db(), 'client_login_lookup', { p_email: email });

export const loginResult = (clientId, ok) =>
  rpc(db(), 'client_login_result', {
    p_client_id: clientId, p_ok: ok, p_max_attempts: business.passwordAttempts, p_lock_minutes: business.passwordLockMinutes
  });

/** @param {'login' | 'signup'} purpose @returns {Promise<{ ok: true, code: string }>} */
export const issueEmailCode = (clientId, purpose) =>
  rpc(db(), 'issue_email_code', {
    p_client_id: clientId, p_purpose: purpose, p_digits: business.emailCodeDigits,
    p_minutes: business.emailCodeMinutes, p_resend_seconds: business.emailCodeResendSeconds
  });

export const checkEmailCode = (clientId, purpose, code) =>
  rpc(db(), 'check_email_code', { p_client_id: clientId, p_purpose: purpose, p_code: code, p_max_attempts: business.emailCodeAttempts });

/** @returns {Promise<string | null>} client id, or null when there is no verified account with this e-mail */
export const createPasswordReset = (email, tokenHash) =>
  rpc(db(), 'create_password_reset', { p_email: email, p_token_hash: tokenHash, p_hours: business.passwordResetHours });

export const resetPassword = (tokenHash, passwordHash) =>
  rpc(db(), 'reset_password', { p_token_hash: tokenHash, p_password_hash: passwordHash });

/** @param {'account' | 'room'} kind */
export const createSession = (clientId, tokenHash, kind, consultationId, days) =>
  rpc(db(), 'create_client_session', {
    p_client_id: clientId, p_token_hash: tokenHash, p_kind: kind, p_consultation_id: consultationId ?? null, p_days: days
  });

/** @returns {Promise<{ clientId: string, kind: string, consultationId: string | null, name: string } | null>} */
export const sessionClient = (tokenHash) => rpc(db(), 'get_session_client', { p_token_hash: tokenHash });

export const revokeSession = (tokenHash) => rpc(db(), 'revoke_client_session', { p_token_hash: tokenHash });

export const checkRoomCode = (slug, code, ipHash) =>
  rpc(db(), 'check_room_code', {
    p_slug: slug, p_code: code, p_ip_hash: ipHash, p_max_attempts: business.roomCodeAttempts, p_lock_minutes: business.roomCodeLockMinutes
  });

/** First name of a client — for the greeting in a letter. The e-mail is never read back: the server already has it. */
export async function clientName(clientId) {
  const { data, error } = await db().from('clients').select('name').eq('id', clientId).maybeSingle();
  if (error || !data) return '';
  return String(data.name ?? '');
}

/** What the room code page shows before the code: topic and time. Nothing personal. */
export async function roomPreview(slug) {
  const { data, error } = await db()
    .from('consultations').select('topic, starts_at, duration_minutes, status').eq('room_slug', slug).maybeSingle();
  if (error || !data || data.status === 'cancelled') return null;
  return { topic: data.topic, startsAt: data.starts_at, durationMinutes: data.duration_minutes, status: data.status };
}

/**
 * A cancelled consultation behind a room link: when it was and the lawyer's reason (the client sees them
 * instead of the code form). Null for any other link.
 * @param {string} slug
 */
export async function cancelledRoom(slug) {
  const { data, error } = await db()
    .from('consultations').select('starts_at, status, cancel_reason').eq('room_slug', slug).maybeSingle();
  if (error || !data || data.status !== 'cancelled') return null;
  return { startsAt: data.starts_at, reason: data.cancel_reason ?? '' };
}

/** Whose consultation is behind a room link (to check a session against it). */
export async function roomOwner(slug) {
  const { data, error } = await db().from('consultations').select('id, client_id').eq('room_slug', slug).maybeSingle();
  if (error || !data) return null;
  return { consultationId: data.id, clientId: data.client_id };
}

/** @returns {Promise<{ email: string, passwordHash: string, lockedUntil: string | null } | null>} the verified account */
export const accountOf = (clientId) => rpc(db(), 'client_account_of', { p_client_id: clientId });

/** @param {'email' | 'password'} kind @param {string | null} value new e-mail or password hash; null — the code again */
export const startAccountChange = (clientId, kind, value) =>
  rpc(db(), 'start_account_change', {
    p_client_id: clientId, p_kind: kind, p_value: value, p_digits: business.emailCodeDigits,
    p_minutes: business.emailCodeMinutes, p_resend_seconds: business.emailCodeResendSeconds
  });

/** @returns {Promise<{ ok: true, oldEmail: string, newEmail: string }>} */
export const finishAccountChange = (clientId, kind, code, keepTokenHash) =>
  rpc(db(), 'finish_account_change', {
    p_client_id: clientId, p_kind: kind, p_code: code, p_max_attempts: business.emailCodeAttempts, p_keep_token_hash: keepTokenHash
  });
