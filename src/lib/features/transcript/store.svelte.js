// What both the lawyer's blocks (transcript tab, «Факты из разговора») and the client's (subtitles) read:
// the transcript kept on the server. Asked again when the room changes (Realtime signal or poll).
import { readTranscript } from './transcript-client.js';

export class TranscriptStore {
  /** @type {Array<{ id: number, speaker: string, text: string, startedMs: number, marks?: any[], translation?: string | null }>} */
  lines = $state([]);
  /** @type {Array<{ id: number, text: string }>} */
  facts = $state([]);

  /** @param {string} url */
  constructor(url) {
    this.url = url;
    this.busy = false;
  }

  async refresh() {
    if (this.busy) return;
    this.busy = true;
    const got = await readTranscript(this.url);
    this.busy = false;
    if (!got) return;
    // a phrase added by this page a moment ago stays until the server has it too
    const known = new Set(got.segments.map((s) => s.id));
    this.lines = [...got.segments, ...this.lines.filter((l) => !known.has(l.id) && l.id > (got.segments.at(-1)?.id ?? 0))];
    this.facts = got.facts;
  }

  /** @param {{ id: number, speaker: string, text: string, startedMs: number }} line */
  add(line) {
    if (!this.lines.some((l) => l.id === line.id)) this.lines = [...this.lines, { ...line, marks: [] }];
  }
}
