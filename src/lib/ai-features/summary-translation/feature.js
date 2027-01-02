// Passport (spec 3.12 step 3): «Отправить также на кыргызском (перевод ИИ)» on the «Итоги» page.
// Translates the checked summary and steps (not the document: documents are filed in Russian) when the lawyer
// sends it. The client sees it with the «перевод ИИ» label. Off: the checkbox is not shown.
export default {
  id: 'summary-translation',
  slots: [],
  audience: 'lawyer',
  model: 'fast',
  prompt: 'v1',
  consent: null,
  humanReview: true,
  runs: 'now',
  limits: { maxTokens: 4000, timeoutMs: 60000 },
  // Settings → AI: the group it is listed in, and what it needs to work
  group: 'after',
  needs: 'consultation-summary',
  defaultEnabled: false
};
