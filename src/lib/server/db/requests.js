// «Новые заявки» for the lawyer: client bookings ahead, with facts from the database only
// (earlier consultations, unpaid payments, AI consent, documents). Read with the lawyer's own client (RLS).
// Writing the AI card is a service task, so it goes with the secret key.
import { serverDb } from './connection.js';
import { fromPostgres } from './errors.js';

const DEBT = ['unpaid', 'rejected'];

/**
 * @param {import('@supabase/supabase-js').SupabaseClient} db the lawyer's client
 * @param {Date} [now]
 */
export async function listRequests(db, now = new Date()) {
  const { data, error } = await db.from('consultations')
    .select('id, client_id, starts_at, created_at, topic, problem, clients (name), consultation_intake (full_story, answers, topic, urgency, lawyer_card)')
    .eq('booked_by', 'client').eq('status', 'scheduled').gte('starts_at', now.toISOString()).order('starts_at');
  if (error) throw fromPostgres(error);
  const rows = data ?? [];
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const clients = [...new Set(rows.map((r) => r.client_id))];
  const [earlier, debts, consents, docs] = await Promise.all([
    db.from('consultations').select('client_id, starts_at').in('client_id', clients).neq('status', 'cancelled'),
    db.from('payments').select('client_id').in('client_id', clients).in('status', DEBT),
    db.from('consents').select('consultation_id').in('consultation_id', ids).eq('kind', 'ai_text'),
    db.from('client_documents').select('id, consultation_id, file_name').in('consultation_id', ids).order('uploaded_at')
  ]);
  for (const r of [earlier, debts, consents, docs]) if (r.error) throw fromPostgres(r.error);
  const consented = new Set((consents.data ?? []).map((c) => c.consultation_id));
  const debtors = new Set((debts.data ?? []).map((d) => d.client_id));
  return rows.map((r) => {
    const intake = Array.isArray(r.consultation_intake) ? r.consultation_intake[0] : r.consultation_intake;
    const client = Array.isArray(r.clients) ? r.clients[0] : r.clients;
    return {
      id: r.id,
      name: client?.name ?? '',
      startsAt: r.starts_at,
      bookedAt: r.created_at,
      problem: r.problem ?? '',
      story: intake?.full_story ?? '',
      answers: intake?.answers ?? [],
      topic: intake?.topic || r.topic || '',
      urgency: intake?.urgency ?? null,
      card: intake?.lawyer_card ?? null,
      hasIntake: Boolean(intake),
      aiConsent: consented.has(r.id),
      repeat: (earlier.data ?? []).some((e) => e.client_id === r.client_id && e.starts_at < r.starts_at),
      debt: debtors.has(r.client_id),
      documents: (docs.data ?? []).filter((d) => d.consultation_id === r.id).map((d) => ({ id: d.id, fileName: d.file_name }))
    };
  });
}

/**
 * @param {string} consultationId
 * @param {{ urgency: 'high' | 'normal', topic: string, card: object }} c
 * @param {boolean} hasIntake
 */
export async function saveCard(consultationId, c, hasIntake, story) {
  const row = { urgency: c.urgency, topic: c.topic, lawyer_card: c.card };
  const q = hasIntake
    ? serverDb().from('consultation_intake').update(row).eq('consultation_id', consultationId)
    : serverDb().from('consultation_intake').insert({ consultation_id: consultationId, full_story: story, ...row });
  const { error } = await q;
  if (error) throw fromPostgres(error);
}

/**
 * «Суть от ИИ» of the lawyer's assistant: only lines, and only where no card is stored yet (a service task).
 * @param {string} consultationId @param {string[]} points @param {boolean} hasIntake @param {string} story
 */
export async function saveGist(consultationId, points, hasIntake, story) {
  const card = { points, clarify: [] };
  const q = hasIntake
    ? serverDb().from('consultation_intake').update({ lawyer_card: card }).eq('consultation_id', consultationId).is('lawyer_card', null)
    : serverDb().from('consultation_intake').insert({ consultation_id: consultationId, full_story: story, lawyer_card: card });
  const { error } = await q;
  if (error) throw fromPostgres(error);
}
