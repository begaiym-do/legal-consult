// Room state that stays fresh (spec 3.3). The server is the only source: on a Realtime signal
// «room:<slug> changed» and by a slow poll the page asks the state endpoint again.
// The signal carries no data, so nothing is trusted from it.
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '$app/env/public';
import { clockOffset } from '#lib/logic/room-clock.js';

// How often to ask anyway, ms: fast while waiting for the other side, slow once the call is on.
const POLL_MS = { waiting: 4000, live: 15000 };
const SIGNAL_EVENT = 'changed';

export class RoomLive {
  /** @type {any} */
  state = $state();
  /** Server clock minus this device's clock, ms. */
  offset = $state(0);

  /** @param {any} initial @param {string} url state endpoint */
  constructor(initial, url) {
    this.state = initial;
    this.offset = clockOffset(initial.serverNow);
    this.url = url;
    /** @type {(() => void)[]} */
    this.stops = [];
    this.busy = false;
  }

  /** Ask the server again. Keeps the old state if the network fails. */
  async refresh() {
    if (this.busy) return;
    this.busy = true;
    try {
      const sent = Date.now();
      const res = await fetch(this.url, { cache: 'no-store', headers: { accept: 'application/json' } });
      if (res.status === 410) {
        // cancelled by the lawyer: the page itself shows «Консультация отменена»
        location.reload();
        return;
      }
      if (res.ok) {
        const next = await res.json();
        // Half the round trip: the server time was read in the middle of it.
        this.offset = clockOffset(next.serverNow, (sent + Date.now()) / 2);
        this.state = next;
      }
    } catch {
      // offline for a moment — the next poll catches up
    } finally {
      this.busy = false;
    }
  }

  /** Starts listening; returns a function that stops everything (call it on destroy). */
  start() {
    const poll = () => {
      const ms = this.state?.status === 'live' ? POLL_MS.live : POLL_MS.waiting;
      const id = setTimeout(async () => {
        await this.refresh();
        if (this.stops.length) poll();
      }, ms);
      this.timer = id;
    };
    const visible = () => document.visibilityState === 'visible' && this.refresh();
    document.addEventListener('visibilitychange', visible);
    this.stops.push(() => document.removeEventListener('visibilitychange', visible));
    this.stops.push(() => clearTimeout(this.timer));
    poll();
    this.listen();
    return () => {
      for (const stop of this.stops.splice(0)) stop();
    };
  }

  /** Realtime Broadcast. Without the Supabase address or key the poll alone keeps the page fresh. */
  async listen() {
    if (!PUBLIC_SUPABASE_URL || !PUBLIC_SUPABASE_PUBLISHABLE_KEY || !this.state?.slug) return;
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const sb = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
      });
      const channel = sb.channel(`room:${this.state.slug}`)
        .on('broadcast', { event: SIGNAL_EVENT }, () => this.refresh())
        .subscribe();
      this.stops.push(() => sb.removeChannel(channel));
    } catch {
      // Realtime unavailable — polling still works
    }
  }
}
