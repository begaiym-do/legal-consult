// Passport (spec 5.2, 3.11 no. 6): «Законы КР» in the lawyer's room (AI page 7). Where to look in the laws of
// Kyrgyzstan: searches only cbd.minjust.gov.kg (web search limited to that site), every card has a link.
// The article number and the current wording are checked by the lawyer.
export default {
  id: 'law-hints',
  slots: ['room.lawyer.tabs'],
  audience: 'lawyer',
  // careful (Sonnet): web search together with a JSON answer is documented for this model, not for the fast one
  model: 'careful',
  prompt: 'v1',
  // the lawyer's own search words; nothing from the client is sent
  consent: null,
  humanReview: false,
  runs: 'now',
  // searches per request on the site, cards shown
  limits: { searches: 3, cards: 3 },
  // web search limited to the Ministry of Justice database (the address is in config/security.js)
  webSearch: 'minjust',
  // Settings → AI: the group it is listed in
  group: 'room',
  defaultEnabled: false
};
