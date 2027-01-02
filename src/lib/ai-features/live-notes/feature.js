// Passport (spec 5.2, 3.11 no. 5): the lawyer's room (AI page 7). In each phrase of the transcript marks
// «Дата», «Сумма», «Договорились» and keeps short «Факты из разговора». Russian speech only; only the lawyer sees it.
export default {
  id: 'live-notes',
  slots: ['room.lawyer.tabs'],
  audience: 'lawyer',
  model: 'fast',
  prompt: 'v1',
  // the transcript exists only with the client's consent 3 «Субтитры и расшифровка»
  consent: 'transcript',
  humanReview: false,
  runs: 'now',
  // facts the AI sees to avoid repeating them
  limits: { knownFacts: 12 },
  // Settings → AI: the group it is listed in, and what it needs to work
  group: 'room',
  needs: 'transcription',
  defaultEnabled: false
};
