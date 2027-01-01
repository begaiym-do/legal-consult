// Passport (spec 5.2, 3.11): the lawyer's assistant — a chat in the cabinet (AI pages 11, 12) and the «Помощник»
// tab in the lawyer's room (AI page 10), and «Суть от ИИ» in the cards of upcoming consultations.
// Only the lawyer sees it; it never sends, confirms or changes anything.
export default {
  id: 'lawyer-assistant',
  slots: ['cabinet.greeting', 'cabinet.aside', 'cabinet.consultation.card', 'room.lawyer.tabs'],
  audience: 'lawyer',
  model: 'careful',
  prompt: 'v1',
  // the lawyer's own data; a client's request text is added only with that client's AI consent (server/assistant)
  consent: null,
  // only the lawyer sees the answers, and nothing reaches the client without the lawyer
  humanReview: false,
  runs: 'now',
  limits: {
    // questions a day: config/security.js, aiLawyerAssistant (one place)
    // earlier questions and answers sent with a new question
    historyTurns: 6,
    // «Суть от ИИ» made on one opening of the cabinet
    gistPerPage: 3,
    maxTokens: 1500,
    timeoutMs: 45000
  },
  // Settings → AI: the group it is listed in
  group: 'cabinet',
  defaultEnabled: false
};
