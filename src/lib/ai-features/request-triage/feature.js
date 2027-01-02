// Passport (spec 5.2): new requests in the cabinet (AI page 6): order, labels, card, «Стоит уточнить».
export default {
  id: 'request-triage',
  slots: ['cabinet.requests'],
  audience: 'lawyer',
  model: 'fast',
  prompt: 'v1',
  // the client's «my text is processed by the AI helper»; without it the request is not sent (spec 3.6)
  consent: 'ai_text',
  // only the lawyer sees it
  humanReview: false,
  runs: 'now',
  limits: { perPage: 5 },
  // Settings → AI: the group it is listed in
  group: 'cabinet',
  defaultEnabled: false
};
