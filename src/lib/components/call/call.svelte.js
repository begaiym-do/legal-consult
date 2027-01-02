// The call in the browser (spec 3.3; also the test call in Settings → Связь). The server gives a key for the channel the consultation is on now;
// Daily runs inside our own tiles and buttons, Whereby in a frame, WhatsApp has no call on the site.
// When the channel changes the page calls connect() again: the old call is left first.
// The Daily library is loaded only when a call starts.
import { describeError, describeMediaError, mediaBlocked, watchBlocked } from './call-errors.js';

/** How the network has been since the last good moment (only the lawyer sees the hint). */
const POOR = ['warning', 'bad'];

export class VideoCall {
  /** idle · joining · daily · frame · whatsapp · none */
  status = $state('idle');
  /** Camera or microphone could not start: '' | 'blocked' | 'busy' | 'missing' | 'other' (describeMediaError). */
  media = $state('');
  /** none: notConnected · failed · notLive */
  reason = $state('');
  /** Why it failed, in the service's words (test call only: a code for the developer). */
  detail = $state('');
  /** Stops the CSP watch of the current start and says what it saw. */
  blocked = () => '';
  frameUrl = $state('');
  audioOnly = $state(false);
  mic = $state(true);
  camera = $state(true);
  screen = $state(false);
  /** @type {{ video: MediaStreamTrack | null, audio: MediaStreamTrack | null, screen: MediaStreamTrack | null, present: boolean }} */
  remote = $state({ video: null, audio: null, screen: null, present: false });
  /** @type {MediaStreamTrack | null} */
  selfVideo = $state(null);
  /** Device time when the video got slow, or 0. */
  poorSince = $state(0);
  /** Network as Daily sees it: good · warning · bad, or '' before the first measure. */
  net = $state('');
  /** Daily's built-in transcription is running in this call (the lawyer's switch). */
  transcribing = $state(false);
  /** @type {{ id: number, own: boolean, text: string, at: number }[]} phrases heard in this call, newest last */
  phrases = $state([]);
  /** @type {((phrase: { own: boolean, text: string, at: number }) => void) | null} the lawyer's page keeps each phrase */
  onphrase = null;

  /** @param {string} url the call endpoint */
  constructor(url) {
    this.url = url;
    /** @type {any} */
    this.call = null;
    this.attempt = 0;
  }

  /** Leaves any call and joins the one for the current channel. */
  async connect() {
    const attempt = ++this.attempt;
    await this.leave();
    this.status = 'joining';
    this.detail = '';
    this.media = '';
    let info;
    try {
      const res = await fetch(this.url, { method: 'POST', headers: { accept: 'application/json' } });
      info = res.ok ? await res.json() : { kind: 'none', reason: 'failed', detail: `site ${res.status}` };
    } catch {
      info = { kind: 'none', reason: 'failed', detail: 'site network' };
    }
    if (attempt !== this.attempt) return;
    this.audioOnly = Boolean(info.audioOnly);
    this.camera = !this.audioOnly;
    if (info.kind === 'daily') await this.joinDaily(info, attempt);
    else if (info.kind === 'frame') {
      this.frameUrl = info.url;
      this.status = 'frame';
    } else if (info.kind === 'whatsapp') this.status = 'whatsapp';
    else {
      this.reason = info.reason ?? 'failed';
      this.detail = typeof info.detail === 'string' ? info.detail : '';
      this.status = 'none';
    }
  }

  /** @param {{ url: string, token: string }} info @param {number} attempt */
  async joinDaily(info, attempt) {
    this.blocked = watchBlocked();
    try {
      const { default: Daily } = await import('@daily-co/daily-js');
      if (attempt !== this.attempt) return;
      const call = Daily.createCallObject({
        videoSource: !this.audioOnly, audioSource: true,
        // load Daily's call program as a plain <script> (allowed by our CSP), not through eval
        dailyConfig: { avoidEval: true }
      });
      this.call = call;
      const update = () => this.update();
      for (const e of ['joined-meeting', 'participant-joined', 'participant-updated', 'participant-left', 'track-started', 'track-stopped']) {
        call.on(e, update);
      }
      call.on('network-quality-change', (e) => this.network(e?.networkState));
      call.on('transcription-started', () => (this.transcribing = true));
      call.on('transcription-stopped', () => (this.transcribing = false));
      call.on('transcription-error', () => (this.transcribing = false));
      call.on('transcription-message', (e) => this.heard(e));
      call.on('error', (e) => this.fail(e));
      // the call goes on (the other side is still heard and seen), but say why our camera or mic is missing
      call.on('camera-error', (e) => {
        const m = describeMediaError(e);
        this.media = m.kind;
        this.detail = m.detail;
      });
      call.on('left-meeting', () => attempt === this.attempt && this.status === 'daily' && this.fail());
      await call.join({ url: info.url, token: info.token, startVideoOff: this.audioOnly });
      if (attempt !== this.attempt) return;
      this.status = 'daily';
      this.blocked();
      this.update();
    } catch (e) {
      if (attempt === this.attempt) this.fail(e);
    }
  }

  /** @param {unknown} [why] what the browser part of the service said */
  fail(why) {
    const blocked = this.blocked();
    const said = describeError(why);
    if (said || blocked) this.detail = `browser ${said}${blocked ? ` | csp ${blocked}` : ''}`.slice(0, 300);
    this.reason = 'failed';
    this.status = 'none';
  }

  /** @param {string | undefined} state good · warning · bad */
  network(state) {
    this.net = state ?? '';
    if (state && POOR.includes(state)) this.poorSince ||= Date.now();
    else this.poorSince = 0;
  }

  /** The lawyer pressed «Подождать»: count again from now. */
  waitLonger() {
    if (this.poorSince) this.poorSince = Date.now();
  }

  update() {
    const all = this.call?.participants?.();
    if (!all) return;
    const playable = (t) => (t?.state === 'playable' && t.persistentTrack) || null;
    const local = all.local;
    this.selfVideo = playable(local?.tracks?.video);
    this.mic = local?.tracks?.audio?.state !== 'off' && local?.tracks?.audio?.state !== 'blocked';
    this.camera = !this.audioOnly && Boolean(this.selfVideo);
    this.screen = local?.tracks?.screenVideo?.state === 'playable';
    // Daily also marks a track «blocked» without a camera-error event in some browsers
    this.media ||= mediaBlocked(local?.tracks, this.audioOnly);
    const other = Object.values(all).find((p) => p && !p.local);
    this.remote = {
      present: Boolean(other),
      video: playable(other?.tracks?.video),
      audio: playable(other?.tracks?.audio),
      screen: playable(other?.tracks?.screenVideo)
    };
  }

  /** @param {'mic' | 'camera' | 'screen'} what */
  toggle(what) {
    const call = this.call;
    if (!call || this.status !== 'daily') return;
    if (what === 'mic') call.setLocalAudio(!this.mic);
    if (what === 'camera' && !this.audioOnly) call.setLocalVideo(!this.camera);
    if (what === 'screen') {
      if (this.screen) call.stopScreenShare();
      else call.startScreenShare();
    }
  }

  /** One finished phrase from Daily's transcription. own: said by this browser's person. */
  heard(e) {
    const text = String(e?.text ?? '').trim();
    if (!text) return;
    const own = e?.participantId === this.call?.participants?.()?.local?.session_id;
    const phrase = { id: (this.phrases.at(-1)?.id ?? 0) + 1, own, text, at: Date.now() };
    this.phrases = [...this.phrases.slice(-199), phrase];
    this.onphrase?.(phrase);
  }

  async leave() {
    const call = this.call;
    this.call = null;
    this.transcribing = false;
    this.remote = { video: null, audio: null, screen: null, present: false };
    this.selfVideo = null;
    this.poorSince = 0;
    this.net = '';
    this.frameUrl = '';
    if (!call) return;
    try {
      await call.leave();
    } catch {
      // already gone
    }
    try {
      await call.destroy();
    } catch {
      // already gone
    }
  }

  /** Stops everything (page closed or the consultation ended). */
  stop() {
    this.attempt++;
    this.status = 'idle';
    return this.leave();
  }
}
