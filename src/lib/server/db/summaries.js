// «Итоги консультации» (spec 3.12, migrations 001800 and 20270103000100).
// The lawyer reads, edits, reviews and sends with their own token (RLS, review_summary, send_summary).
// The AI draft is written by the server (a job) with the secret key. The client gets a summary only when it is
// «sent», and only for their own consultation (the server filters by client_id from the session).
import { DbError, fromPostgres } from './errors.js';
import { rpc, serverDb } from './connection.js';

export const SUMMARY_FEATURE = 'consultation-summary';
const COLUMNS = 'status, summary, steps, document, document_title, template, translation, by_ai, reviewed_at, sent_at';

/** @param {any} row */
export function toSummary(row) {
  if (!row) return null;
  let translation = null;
  try {
    translation = row.translation ? JSON.parse(row.translation) : null;
  } catch {
    translation = null;
  }
  return {
    status: /** @type {'draft' | 'reviewed' | 'sent'} */ (row.status),
    summary: row.summary ?? '',
    steps: Array.isArray(row.steps) ? row.steps : [],
    document: row.document ?? '',
    documentTitle: row.document_title ?? '',
    template: row.template ?? null,
    translation,
    byAi: row.by_ai !== false,
    sentAt: row.sent_at ?? null
  };
}

/**
 * Everything the «Итоги» page needs (the lawyer's RLS). null if there is no such consultation.
 * @param {import('@supabase/supabase-js').SupabaseClient} sb @param {string} id
 */
export async function lawyerSummary(sb, id) {
  const [c, s, j] = await Promise.all([
    sb.from('consultations').select('id, room_slug, topic, problem, status, starts_at, ended_at, billed_minutes, clients(name)').eq('id', id).maybeSingle(),
    sb.from('consultation_summaries').select(COLUMNS).eq('consultation_id', id).maybeSingle(),
    sb.from('ai_jobs').select('id, status, attempts, error_code, updated_at').eq('consultation_id', id).eq('feature', SUMMARY_FEATURE)
      .order('created_at', { ascending: false }).limit(1).maybeSingle()
  ]);
  for (const r of [c, s, j]) if (r.error) throw fromPostgres(r.error);
  if (!c.data) return null;
  const row = /** @type {any} */ (c.data);
  return {
    consultation: {
      id: row.id, slug: row.room_slug, topic: row.topic ?? '', problem: row.problem ?? '', status: row.status,
      startsAt: row.starts_at, endedAt: row.ended_at, minutes: row.billed_minutes ?? null, clientName: row.clients?.name ?? ''
    },
    summary: toSummary(s.data),
    job: j.data ? { id: j.data.id, status: j.data.status, attempts: j.data.attempts, errorCode: j.data.error_code, updatedAt: j.data.updated_at } : null
  };
}

/** The client's story from the booking (the lawyer's RLS), or ''. */
export async function intakeStory(sb, id) {
  const { data, error } = await sb.from('consultation_intake').select('full_story').eq('consultation_id', id).maybeSingle();
  if (error) throw fromPostgres(error);
  return data?.full_story ?? '';
}

/**
 * Summary status of each consultation for the cards in the cabinet: none · preparing · failed · review · sent.
 * @param {import('@supabase/supabase-js').SupabaseClient} sb @param {string[]} ids
 */
export async function summaryStatuses(sb, ids) {
  if (!ids.length) return {};
  const [s, j] = await Promise.all([
    sb.from('consultation_summaries').select('consultation_id, status, sent_at').in('consultation_id', ids),
    sb.from('ai_jobs').select('consultation_id, status, created_at').eq('feature', SUMMARY_FEATURE).in('consultation_id', ids)
      .order('created_at', { ascending: false })
  ]);
  if (s.error) throw fromPostgres(s.error);
  if (j.error) throw fromPostgres(j.error);
  /** @type {Record<string, { state: string, sentAt?: string | null }>} */
  const out = {};
  for (const job of j.data ?? []) {
    if (out[job.consultation_id]) continue;
    out[job.consultation_id] = { state: job.status === 'failed' ? 'failed' : 'preparing' };
  }
  for (const row of s.data ?? []) {
    out[row.consultation_id] = row.status === 'sent' ? { state: 'sent', sentAt: row.sent_at } : { state: 'review' };
  }
  return out;
}

/**
 * The lawyer saves the texts (any change returns a reviewed summary to draft, 001800).
 * @param {import('@supabase/supabase-js').SupabaseClient} sb @param {string} id
 * @param {{ summary: string, steps: unknown[], document: string, documentTitle: string, translation?: string | null }} v
 */
export async function saveSummary(sb, id, v) {
  const row = { summary: v.summary, steps: v.steps, document: v.document, document_title: v.documentTitle };
  if (v.translation !== undefined) Object.assign(row, { translation: v.translation });
  const { data, error } = await sb.from('consultation_summaries').update(row).eq('consultation_id', id).select('status');
  if (error) throw fromPostgres(error);
  if (!data?.length) throw new DbError('NOT_FOUND');
}

/** «Другой шаблон»: the AI rewrote only the document. */
export async function saveDocument(sb, id, v) {
  const { error } = await sb.from('consultation_summaries')
    .update({ document: v.document, document_title: v.documentTitle, template: v.template }).eq('consultation_id', id);
  if (error) throw fromPostgres(error);
}

export const startManualSummary = (sb, id) => rpc(sb, 'start_manual_summary', { p_consultation_id: id });

/** «Я проверил» + «Отправить клиенту»: the database allows sending only a reviewed summary. */
export async function reviewAndSend(sb, id) {
  await rpc(sb, 'review_summary', { p_consultation_id: id });
  await rpc(sb, 'send_summary', { p_consultation_id: id });
}

/**
 * The AI draft from a job (secret key). Never replaces a summary the lawyer already has.
 * @param {string} id @param {string} jobId
 * @param {{ summary: string, steps: unknown[], document: string, documentTitle: string, template: string }} d
 */
export async function insertAiSummary(id, jobId, d) {
  const { error } = await serverDb().from('consultation_summaries').upsert({
    consultation_id: id, summary: d.summary, steps: d.steps, document: d.document, document_title: d.documentTitle,
    template: d.template, by_ai: true, ai_job_id: jobId
  }, { onConflict: 'consultation_id', ignoreDuplicates: true });
  if (error) throw fromPostgres(error);
}

/**
 * The client's view (secret key, filtered by client_id): the summary only once it is sent;
 * 'pending' while a job or a draft exists; null when there is nothing to wait for.
 * @param {string} id @param {string} clientId
 */
export async function clientSummary(id, clientId) {
  const db = serverDb();
  const { data: c, error } = await db.from('consultations').select('id, status').eq('id', id).eq('client_id', clientId).maybeSingle();
  if (error) throw fromPostgres(error);
  if (!c || c.status !== 'ended') return null;
  const [s, j] = await Promise.all([
    db.from('consultation_summaries').select(COLUMNS).eq('consultation_id', id).maybeSingle(),
    db.from('ai_jobs').select('id').eq('consultation_id', id).eq('feature', SUMMARY_FEATURE).limit(1)
  ]);
  if (s.error) throw fromPostgres(s.error);
  if (s.data?.status === 'sent') {
    const sum = /** @type {NonNullable<ReturnType<typeof toSummary>>} */ (toSummary(s.data));
    return { state: /** @type {const} */ ('sent'), ...sum, template: undefined };
  }
  return s.data || (j.data ?? []).length ? { state: /** @type {const} */ ('pending') } : null;
}

/** The client's payment for the end screen (secret key, filtered by client_id), or null. */
export async function clientEndPayment(id, clientId) {
  const { data, error } = await serverDb().from('payments').select('id, amount, status')
    .eq('consultation_id', id).eq('client_id', clientId).maybeSingle();
  if (error) throw fromPostgres(error);
  return data ? { id: data.id, amount: data.amount, status: data.status } : null;
}
