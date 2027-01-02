// Passport (spec 5.2): helps the client describe the problem at booking (AI page 1).
export default {
  id: 'intake-helper',
  slots: ['booking.problem'],
  audience: 'client',
  model: 'fast',
  prompt: 'v1',
  // «my text is processed by the AI helper» (spec 4.9.2)
  consent: 'ai_text',
  // the client chooses the text himself; nothing legal reaches him
  humanReview: false,
  runs: 'now',
  limits: { perBooking: 5 },
  // Settings → AI: the group it is listed in
  group: 'client',
  defaultEnabled: false
};
