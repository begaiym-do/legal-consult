// Fields of the AI helper on /book (spec 3.1): full story, consent, topic, short version, answers.
// Everything is optional: without the helper the booking is the usual form.
import business from '#config/business.js';

/** @param {FormData} form */
export function parseIntake(form) {
  const text = (k, max) => String(form.get(k) ?? '').trim().slice(0, max);
  const story = text('story', business.storyMaxLength);
  let answers = [];
  try {
    const raw = JSON.parse(String(form.get('aiAnswers') ?? '[]'));
    if (Array.isArray(raw)) {
      answers = raw.slice(0, 3).map((x) => ({ q: String(x?.q ?? '').slice(0, 150), a: String(x?.a ?? '').slice(0, 200).trim() }))
        .filter((x) => x.q);
    }
  } catch {
    answers = [];
  }
  return {
    story,
    aiConsent: form.get('aiConsent') !== null,
    topic: text('aiTopic', 60),
    shortVersion: text('aiShort', business.problemMaxLength),
    answers
  };
}
