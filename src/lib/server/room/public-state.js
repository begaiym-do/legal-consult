// What the browser gets about a room: only what the screens show. The client sees their own number
// (the «Продолжим в WhatsApp» window); the lawyer sees the client's name and number.
import site from '#config/site.js';

/**
 * @param {ReturnType<typeof import('../db/room.js').lawyerRoom> extends Promise<infer R> ? NonNullable<R> : never} room
 * @param {'client' | 'lawyer'} role
 * @param {string} lang
 */
export function publicState(room, role, lang) {
  const lawyerName = site.lawyerName[lang] ?? site.lawyerName.ru;
  return {
    role,
    slug: room.slug,
    topic: room.topic,
    startsAt: room.startsAt,
    durationMinutes: room.durationMinutes,
    status: room.status,
    docUrl: room.docUrl,
    channel: room.channel,
    startedAt: room.startedAt,
    endedAt: room.endedAt,
    billedMinutes: room.billedMinutes,
    amount: room.amount,
    pricePerMinute: room.pricePerMinute,
    laws: room.laws,
    transcription: room.transcription,
    transcriptConsent: room.transcriptConsent,
    captionLang: room.captionLang ?? 'none',
    // none: no switch and no captions at all, the room looks as before
    transcriptionStart: room.transcriptionStart ?? 'none',
    serverNow: room.serverNow,
    lawyerName,
    clientName: room.client.name,
    clientWhatsapp: room.client.whatsapp
  };
}
