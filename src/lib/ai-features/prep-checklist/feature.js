// Passport (spec 5.2): «Что подготовить» after booking (AI page 2). Only a list of papers, no advice.
export default {
  id: 'prep-checklist',
  slots: ['booking.confirmed'],
  audience: 'client',
  model: 'fast',
  prompt: 'v1',
  consent: 'ai_text',
  humanReview: false,
  runs: 'now',
  limits: { perBooking: 3 },
  // Settings → AI: the group it is listed in
  group: 'client',
  defaultEnabled: false
};
