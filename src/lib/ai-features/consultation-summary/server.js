// What consultation-summary sends and keeps. Sent: the date, topic, the client's request and story, the transcript
// (only phrases kept with the client's consent), the templates. Not sent: the client's name, phones, e-mails, codes
// (redact); the site puts the name into [имя клиента] itself.
import { redact } from '#lib/server/ai/redact.js';
import { validDay } from '#lib/logic/summary.js';
import { summaryStatuses } from '#lib/server/db/summaries.js';
import passport from './feature.js';

const SPEAKER = { lawyer: 'Юрист', client: 'Клиент' };

/**
 * @param {unknown} raw { date, topic, problem, story, transcript: [{speaker, text}], templates: [{id, title, body}], template? }
 */
export function buildRequest(raw) {
  const input = /** @type {any} */ (raw ?? {});
  const templates = Array.isArray(input.templates) ? input.templates : [];
  if (!templates.length || !(input.problem || input.story || input.transcript?.length)) return null;
  let left = passport.limits.transcriptChars;
  const lines = [];
  for (const s of input.transcript ?? []) {
    const line = `${SPEAKER[s.speaker] ?? 'Участник'}: ${String(s.text ?? '').trim()}`;
    if (line.length > left) break;
    left -= line.length;
    lines.push(line);
  }
  const parts = [
    `Дата консультации: ${input.date ?? ''}`,
    `Тема: ${input.topic ?? ''}`,
    `Заявка клиента: ${input.problem ?? ''}`,
    input.story ? `Рассказ клиента при записи: ${input.story}` : '',
    lines.length ? `Расшифровка разговора:\n${lines.join('\n')}` : 'Расшифровки нет: составь конспект только по заявке.',
    'Шаблоны документов:',
    ...templates.map((t) => `<template id="${t.id}" title="${t.title}">\n${t.body}\n</template>`),
    input.template ? `Используй шаблон: ${input.template}` : 'Выбери один подходящий шаблон.'
  ];
  return { userData: redact(parts.filter(Boolean).join('\n\n')) };
}

/**
 * @param {import('zod').infer<typeof import('./schema.js').responseSchema>} answer
 * @param {unknown} raw
 */
export function handleResponse(answer, raw) {
  const input = /** @type {any} */ (raw ?? {});
  const ids = (input.templates ?? []).map((t) => t.id);
  const template = input.template && ids.includes(input.template) ? input.template : ids.includes(answer.template) ? answer.template : ids[0];
  if (!template) return null;
  return {
    summary: answer.summary.trim(),
    steps: answer.steps.map((s) => ({
      title: s.title.trim(), note: s.note.trim(), due: validDay(s.due) ? s.due : null, when: s.when?.trim() || null
    })),
    template,
    documentTitle: answer.documentTitle.trim(),
    document: answer.document.trim()
  };
}

/** Slot data: the summary status of past consultations on the cabinet cards. */
export async function slotData(ctx) {
  if (ctx?.slot !== 'cabinet.consultation.after' || !ctx.supabase) return null;
  return summaryStatuses(ctx.supabase, ctx.ids ?? []);
}
