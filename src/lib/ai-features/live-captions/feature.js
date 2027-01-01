// Passport (spec 5.2, 3.11 no. 4): the client's subtitles (AI page 3). Translates a Russian phrase of the
// transcript into Kyrgyz — only if the client chose «Кыргызча». Shown with the «перевод ИИ» label.
export default {
  id: 'live-captions',
  slots: ['room.client.panel'],
  // called from the lawyer's page when it sends a phrase (the client's choice is read from the database)
  audience: 'lawyer',
  model: 'fast',
  prompt: 'v1',
  consent: 'transcript',
  humanReview: false,
  runs: 'now',
  limits: {},
  // Settings → AI: the group it is listed in, and what it needs to work
  group: 'room',
  needs: 'transcription',
  defaultEnabled: false
};
