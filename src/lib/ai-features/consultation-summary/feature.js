// Passport (spec 5.2, 3.11 no. 7, 3.12): «Итоги консультации». After the end a job prepares «Коротко о главном»,
// steps with dates and a document draft from a template (AI page 8). The client gets it only after the lawyer's
// «Я проверил» and «Отправить клиенту» (AI page 4). Without the transcript (no consent, Kyrgyz talk, pause)
// the summary is built from the request only, so the feature itself needs no consent.
export default {
  id: 'consultation-summary',
  slots: ['cabinet.consultation.after', 'cabinet.consultation.summary', 'room.end'],
  audience: 'lawyer',
  model: 'careful',
  prompt: 'v1',
  consent: null,
  humanReview: true,
  runs: 'job',
  // attempts per consultation; transcript characters sent; a longer answer and wait than the usual ones
  limits: { perConsultation: 3, transcriptChars: 40000, maxTokens: 8000, timeoutMs: 90000 },
  // Settings → AI: the group it is listed in
  group: 'after',
  defaultEnabled: false
};
