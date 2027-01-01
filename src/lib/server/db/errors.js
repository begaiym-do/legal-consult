// Database errors → what to tell a person. Functions raise text codes (SLOT_TAKEN…) or return
// {ok: false, error, …}; both become a DbError with an i18n key «db.error.<CODE>» (spec 6.1).

/** Codes the database may send. Each one has a text in i18n (common.*.json, «db.error.<CODE>»). */
export const DB_ERROR_CODES = [
  'BOOKING_LOCKED', 'SLOT_TAKEN', 'OUTSIDE_SCHEDULE', 'DAY_OFF', 'TOO_SOON', 'TOO_FAR', 'PROBLEM_REQUIRED',
  'PROBLEM_TOO_LONG', 'AGREEMENT_REQUIRED', 'NOT_FOUND', 'LOCKED', 'WRONG_CODE', 'ALREADY_SUBMITTED',
  'RECEIPT_REQUIRED', 'AMOUNT_REQUIRED', 'BAD_TRANSFER_DATE', 'NOT_PENDING', 'CANNOT_MARK_PAID', 'FORBIDDEN',
  'NOT_LIVE', 'CANNOT_START', 'CANNOT_CANCEL', 'CANNOT_MOVE', 'APPEND_ONLY', 'EMAIL_TAKEN', 'WHATSAPP_TAKEN', 'WRONG_PASSWORD',
  'CODE_EXPIRED', 'TOO_OFTEN', 'LINK_INVALID', 'WRONG_STATE', 'ALREADY_SENT', 'SETTINGS_MISSING',
  'REQUISITES_MISSING', 'NO_CONSENT', 'TRANSCRIPTION_OFF', 'BAD_STATE', 'SPEECH_FAILED', 'NOT_ENDED', 'BAD_INPUT', 'INVALID_DATA', 'UNAVAILABLE', 'UNKNOWN'
];

export class DbError extends Error {
  /** @param {string} code @param {Record<string, unknown>} [params] */
  constructor(code, params = {}) {
    super(code);
    this.name = 'DbError';
    this.code = DB_ERROR_CODES.includes(code) ? code : 'UNKNOWN';
    this.params = params;
  }

  /** i18n key of the message for people. */
  get key() {
    return this.code === 'UNKNOWN' ? 'error.generic' : `db.error.${this.code}`;
  }
}

/**
 * Turns a PostgREST / Postgres error into a DbError.
 * @param {{ code?: string, message?: string, details?: string } | null | undefined} error
 */
export function fromPostgres(error) {
  if (!error) return new DbError('UNKNOWN');
  if (error.code === 'P0001') {
    let params = {};
    try {
      params = error.details ? JSON.parse(error.details) : {};
    } catch {
      params = {};
    }
    return new DbError(String(error.message), params);
  }
  if (error.code === '42501') return new DbError('FORBIDDEN');
  if (error.code === '23514' || error.code === '22P02' || error.code === '23502') return new DbError('INVALID_DATA');
  if (error.code === 'PGRST301' || error.code === 'PGRST302') return new DbError('FORBIDDEN');
  return new DbError('UNKNOWN', { pgCode: error.code });
}

/**
 * Functions that answer {ok: false, error, …} instead of raising (codes, passwords).
 * @param {{ ok?: boolean, error?: string, [k: string]: unknown } | null} result
 */
export function fromResult(result) {
  if (!result || result.ok !== false) return null;
  const { ok, error, ...params } = result;
  return new DbError(String(error), params);
}
