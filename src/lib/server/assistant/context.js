// What the lawyer's assistant may read (stage 12). Read with the lawyer's own client, so RLS and AAL2 apply.
// The text for AI never has names (they become «Клиент N»), phones, e-mails, payment codes or requisites;
// a client's request text goes in only with that client's AI consent. Ids become C1…, D1… for the AI.
import business from '#config/business.js';
import { aliasMap, hideNames } from '#lib/logic/aliases.js';
import { formatNumber } from '#lib/logic/format.js';
import { siteDay } from '#lib/logic/site-time.js';
import { fromPostgres } from '../db/errors.js';

const COLS = 'id, client_id, starts_at, duration_minutes, topic, status, problem, booked_by, doc_url, clients(id, name, whatsapp)';
const OPEN = ['scheduled', 'waiting', 'live'];
const STATUS = { scheduled: 'запланирована', waiting: 'клиент ждёт в комнате', live: 'идёт', ended: 'прошла' };
const PAY = { unpaid: 'не оплачена', rejected: 'платёж не найден, ждём новый чек', pending: 'чек прислан, ждёт вашей проверки' };
const PROBLEM_CHARS = 300;
const STORY_CHARS = 3000;
const TRANSCRIPT_CHARS = 8000;

const one = (v) => (Array.isArray(v) ? v[0] : v);
const time = (iso) => new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit', timeZone: business.timeZone }).format(new Date(iso));
const when = (iso) => `${siteDay(new Date(iso))} ${time(iso)}`;
const money = (n) => `${formatNumber(n ?? 0)} ${business.currency}`;

/** «2027-01-01, пятница, 14:05» in Bishkek. @param {Date} now */
export function todayLine(now) {
  const day = new Intl.DateTimeFormat('ru', { weekday: 'long', timeZone: business.timeZone }).format(now);
  return `${siteDay(now)}, ${day}, ${time(now.toISOString())}`;
}

/** @param {{ data: any[] | null, error: any }} r */
function rows(r) {
  if (r.error) throw fromPostgres(r.error);
  return r.data ?? [];
}

/**
 * The cabinet's data: upcoming and recent consultations, their documents and gists, unpaid consultations.
 * @param {import('@supabase/supabase-js').SupabaseClient} sb
 */
export async function cabinetData(sb) {
  const [upcoming, past, payments] = await Promise.all([
    sb.from('consultations').select(COLS).in('status', OPEN).order('starts_at').limit(40),
    sb.from('consultations').select(COLS).eq('status', 'ended').order('starts_at', { ascending: false }).limit(20),
    sb.from('payments').select('id, amount, status, client_id, consultation_id, clients(id, name, whatsapp), consultation:consultations(starts_at, topic)')
      .in('status', Object.keys(PAY)).order('created_at', { ascending: false }).limit(60)
  ]).then((r) => r.map(rows));
  const consultations = [...upcoming, ...past];
  const ids = consultations.map((c) => c.id);
  const [intake, consents, documents] = ids.length
    ? await Promise.all([
      sb.from('consultation_intake').select('consultation_id, lawyer_card').in('consultation_id', ids),
      sb.from('consents').select('consultation_id').in('consultation_id', ids).eq('kind', 'ai_text'),
      sb.from('client_documents').select('id, consultation_id, file_name').in('consultation_id', ids).order('uploaded_at')
    ]).then((r) => r.map(rows))
    : [[], [], []];
  return { consultations, payments, intake, consented: consents.map((c) => c.consultation_id), documents };
}

/** Every client in the data, for the aliases and for the WhatsApp links. */
function clientsOf(list) {
  return list.map((r) => one(r.clients)).filter(Boolean).map((c) => ({ id: c.id, name: c.name ?? '', whatsapp: c.whatsapp ?? '' }));
}

/**
 * The cabinet's data as text for AI, and what the aliases mean.
 * @param {Awaited<ReturnType<typeof cabinetData>>} d
 */
export function describeCabinet(d) {
  const clients = clientsOf([...d.consultations, ...d.payments]);
  const map = aliasMap(clients);
  const who = (r) => map.find((c) => c.id === (one(r.clients)?.id ?? r.client_id))?.alias ?? 'клиент';
  const hide = (s) => hideNames(s, map);
  const refs = /** @type {Record<string, { kind: string, id: string, status?: string }>} */ ({});
  const cAlias = new Map();
  d.consultations.forEach((c, i) => { cAlias.set(c.id, `C${i + 1}`); refs[`C${i + 1}`] = { kind: 'consultation', id: c.id, status: c.status }; });
  const docsBy = new Map();
  d.documents.forEach((doc, i) => {
    const a = `D${i + 1}`;
    refs[a] = { kind: 'document', id: doc.id };
    docsBy.set(doc.consultation_id, [...(docsBy.get(doc.consultation_id) ?? []), `${a} «${hide(doc.file_name)}»`]);
  });
  const consented = new Set(d.consented);
  const gist = new Map(d.intake.map((x) => [x.consultation_id, Array.isArray(x.lawyer_card?.points) ? x.lawyer_card.points : []]));

  const line = (c) => {
    const parts = [`[${cAlias.get(c.id)}] ${when(c.starts_at)}, ${c.duration_minutes} мин`, who(c), c.topic && `тема «${hide(c.topic)}»`, STATUS[c.status] ?? c.status];
    if (c.booked_by === 'client') parts.push('записался сам');
    const points = gist.get(c.id) ?? [];
    if (points.length) parts.push(`суть: ${hide(points.join('; '))}`);
    else if (consented.has(c.id) && c.problem) parts.push(`заявка: ${hide(String(c.problem).slice(0, PROBLEM_CHARS))}`);
    const docs = docsBy.get(c.id);
    if (docs) parts.push(`документы: ${docs.join(', ')}`);
    return `- ${parts.filter(Boolean).join(' · ')}`;
  };
  const up = d.consultations.filter((c) => OPEN.includes(c.status));
  const past = d.consultations.filter((c) => c.status === 'ended');
  const pay = d.payments.map((p) => {
    const c = one(p.consultation);
    const ref = cAlias.get(p.consultation_id);
    return `- ${who(p)} · консультация ${c ? siteDay(new Date(c.starts_at)) : ''}${ref ? ` [${ref}]` : ''} · ${money(p.amount)} · ${PAY[p.status]}`;
  });
  const text = [
    `Консультации впереди:\n${up.map(line).join('\n') || '- нет'}`,
    `Прошедшие консультации (последние):\n${past.map(line).join('\n') || '- нет'}`,
    `Неоплаченные консультации:\n${pay.join('\n') || '- нет'}`
  ].join('\n\n');
  return { text, map, clients, refs };
}

/**
 * One consultation for the room's tab: the request (with consent), documents, laws and the conversation so far.
 * @param {import('@supabase/supabase-js').SupabaseClient} sb @param {string} id
 */
export async function roomData(sb, id) {
  const c = one(rows(await sb.from('consultations').select(COLS).eq('id', id).limit(1)));
  if (!c) return null;
  const [intake, consents, documents, laws, segments] = await Promise.all([
    sb.from('consultation_intake').select('full_story, lawyer_card').eq('consultation_id', id).limit(1),
    sb.from('consents').select('kind').eq('consultation_id', id),
    sb.from('client_documents').select('id, file_name').eq('consultation_id', id).order('uploaded_at'),
    sb.from('consultation_laws').select('title, url').eq('consultation_id', id),
    sb.from('transcript_segments').select('speaker, text').eq('consultation_id', id).order('started_ms').limit(2000)
  ]).then((r) => r.map(rows));
  return { consultation: c, intake: one(intake) ?? null, consents: consents.map((k) => k.kind), documents, laws, segments };
}

/** @param {NonNullable<Awaited<ReturnType<typeof roomData>>>} d */
export function describeRoom(d) {
  const c = d.consultation;
  const clients = clientsOf([c]);
  const map = aliasMap(clients);
  const hide = (s) => hideNames(s, map);
  const alias = map[0]?.alias ?? 'клиент';
  const refs = /** @type {Record<string, { kind: string, id: string, status?: string }>} */ ({ C1: { kind: 'consultation', id: c.id, status: c.status } });
  const docs = d.documents.map((doc, i) => { refs[`D${i + 1}`] = { kind: 'document', id: doc.id }; return `D${i + 1} «${hide(doc.file_name)}»`; });
  const consent = d.consents.includes('ai_text');
  const story = consent ? hide(String(d.intake?.full_story || c.problem || '').slice(0, STORY_CHARS)) : '';
  const talk = d.segments.map((s) => `${s.speaker === 'lawyer' ? 'Юрист' : alias}: ${s.text}`).join('\n');
  const text = [
    `[C1] Консультация ${when(c.starts_at)}, ${c.duration_minutes} мин · ${alias}${c.topic ? ` · тема «${hide(c.topic)}»` : ''}`,
    story ? `Заявка клиента:\n${story}` : 'Текста заявки нет (или клиент не разрешил передавать его помощнику).',
    `Документы клиента: ${docs.join(', ') || 'нет'}`,
    `Законы, добавленные в документ: ${d.laws.map((l) => `«${l.title}»`).join(', ') || 'нет'}`,
    talk ? `Разговор (расшифровка):\n${hide(talk.slice(-TRANSCRIPT_CHARS))}` : 'Расшифровки разговора нет.'
  ].join('\n\n');
  return { text, map, clients, refs };
}
