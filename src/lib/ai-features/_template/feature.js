// Passport of an AI feature (spec 5.2). Copy the _template folder under the feature id and fill this in.
export default {
  id: '_template',
  // slots the feature fills (see slots/slot-names.js)
  slots: [],
  // who calls it: 'client' | 'lawyer' | 'server'
  audience: 'lawyer',
  // model from config/ai.js: 'fast' | 'careful'
  model: 'fast',
  // prompt version: prompts/v1.ru.md
  prompt: 'v1',
  // consent required (spec 4.9), or null
  consent: null,
  // result reaches the client only after the lawyer's review
  humanReview: true,
  // 'now' — immediately, 'job' — as a task in ai_jobs
  runs: 'now',
  limits: {},
  // new features are always off; the lawyer switches them on in Settings → AI
  // Settings → AI: client · cabinet · room · after (and needs: 'transcription' or another feature id)
  group: 'cabinet',
  defaultEnabled: false
};
