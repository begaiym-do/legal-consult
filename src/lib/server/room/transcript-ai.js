// After a phrase is kept (stage 8b, approved sketch): live-notes marks it and may keep a fact; live-captions
// translates it into Kyrgyz if the client chose «Кыргызча». Both only through the AI gateway, both optional:
// if the AI is off or fails, the phrase stays as it is and the consultation goes on.
import { callAi } from '../ai/gateway.js';
import * as store from '../db/transcripts.js';

/**
 * @param {{ room: { id: string, transcriptConsent: boolean }, segment: { id: number, speaker: string, text: string },
 *   lawyer: any, db: any }} p db: the lawyer's client, to read the facts already kept
 * @param {{ ai?: typeof callAi, save?: typeof store }} [deps]
 * @returns {Promise<boolean>} whether anything new was saved (then the room gets a signal)
 */
export async function afterPhrase({ room, segment, lawyer, db }, deps = {}) {
  const { ai = callAi, save = store } = deps;
  const who = { lawyer, consent: room.transcriptConsent, consultationId: room.id };
  const jobs = [notes(), translate()];
  const done = await Promise.all(jobs.map((j) => j.catch(() => false)));
  return done.some(Boolean);

  async function notes() {
    const facts = (await save.listFacts(db, room.id).catch(() => [])).map((f) => f.text);
    const res = await ai('live-notes', { text: segment.text, speaker: segment.speaker, facts }, who);
    if (!res.ok) return false;
    const { marks, fact } = /** @type {{ marks: Array<{ kind: string, text: string }>, fact: string | null }} */ (res.data);
    if (marks.length) await save.saveMarks(segment.id, marks);
    if (fact && !facts.includes(fact)) await save.addFact(room.id, segment.id, fact, marks.find((m) => m.kind !== 'agreed')?.kind);
    return Boolean(marks.length || fact);
  }

  async function translate() {
    if ((await save.captionLang(room.id)) !== 'ky') return false;
    const res = await ai('live-captions', { text: segment.text }, who);
    if (!res.ok) return false;
    await save.saveTranslation(segment.id, /** @type {{ translation: string }} */ (res.data).translation);
    return true;
  }
}

/**
 * Which room AI features are on (the page shows their tabs and blocks only then). Marks and subtitles need the
 * transcription to be offered at all; the law search does not.
 * @param {boolean} offered Settings -> Connection offers transcription
 */
export async function roomAi(offered, deps = {}) {
  const { featureSettings } = await import('../ai/settings.js');
  const read = deps.read ?? featureSettings;
  const on = (id) => read(id).then((s) => s.enabled).catch(() => false);
  const [notes, captions, laws, assistant] = await Promise.all([
    offered && on('live-notes'), offered && on('live-captions'), on('law-hints'), on('lawyer-assistant')
  ]);
  // slots: the features the page may put into its slots (stage 12: the «Помощник» tab)
  return { notes: Boolean(notes), captions: Boolean(captions), laws: Boolean(laws), slots: assistant ? ['lawyer-assistant'] : [] };
}
