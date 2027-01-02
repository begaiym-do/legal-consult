<script>
  // One room page for both sides: keeps the state fresh (RoomLive) and shows the stage the database is in.
  // Client: waiting → consultation → "Consultation ended". Lawyer: entering starts the consultation.
  import { onMount, untrack } from 'svelte';
  import { deserialize } from '$app/forms';
  import SiteHeader from '#lib/components/layout/SiteHeader.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { elapsedMs } from '#lib/logic/room-clock.js';
  import EndCallDialog from './EndCallDialog.svelte';
  import EndScreen from './EndScreen.svelte';
  import { VideoCall } from '#lib/components/call/call.svelte.js';
  import { RoomLive } from './live.svelte.js';
  import RoomHeader from './RoomHeader.svelte';
  import RoomScreen from './RoomScreen.svelte';
  import SwitchNotice from './SwitchNotice.svelte';
  import { useNow } from './Ticker.svelte.js';
  import WaitingScreen from './WaitingScreen.svelte';

  /**
   * @type {{ initial: any, stateUrl: string, callUrl: string, connection?: any,
   *   waitingExtra?: import('svelte').Snippet<[any, () => void]>, videoExtra?: import('svelte').Snippet<[any, any, () => void]>,
   *   panels?: any[], lawExtra?: import('svelte').Snippet<[any, () => void]>, endAi?: string[] }}
   * waitingExtra(room, refresh), videoExtra(room, call, refresh), panels (tabs, see RoomScreen): blocks of other
   * features (stage 8: transcription, subtitles)
   */
  let { initial, stateUrl, callUrl, connection = null, waitingExtra, videoExtra, panels = [], lawExtra, endAi = [] } = $props();
  const { t } = useI18n();
  // svelte-ignore state_referenced_locally
  const live = new RoomLive(initial, stateUrl);
  // svelte-ignore state_referenced_locally
  const call = new VideoCall(callUrl);
  const now = useNow(() => live.offset);
  const room = $derived(live.state);
  const lawyer = $derived(room.role === 'lawyer');
  const elapsed = $derived(elapsedMs(room.startedAt, room.endedAt, 0, now.value));
  let ending = $state(false);
  let startError = $state('');
  const refresh = () => live.refresh();

  // The call follows the database: joins when live, rejoins when the channel changes, leaves at the end.
  const callKey = $derived(room.status === 'live' ? `live:${room.channel ?? 'video'}` : room.status);
  $effect(() => {
    const live = callKey.startsWith('live:');
    untrack(() => (live ? call.connect() : call.stop()));
  });

  onMount(() => {
    const stop = live.start();
    if (lawyer && room.status !== 'live') start();
    return () => {
      stop();
      call.stop();
    };
  });

  /** The lawyer is on the room page: the consultation begins (spec 3.2.2). */
  async function start() {
    try {
      const res = await fetch('?/start', { method: 'POST', body: new FormData(), headers: { 'x-sveltekit-action': 'true' } });
      const result = deserialize(await res.text());
      startError = result.type === 'success' ? '' : (result.type === 'failure' && result.data?.error) || 'error.generic';
    } catch {
      startError = 'error.generic';
    }
    await live.refresh();
  }
</script>

{#if room.status === 'live'}
  <div class="live">
    <RoomHeader {room} now={now.value} />
    <RoomScreen {room} {call} now={now.value} {connection} {videoExtra} {panels} {lawExtra} onchanged={refresh} onend={() => (ending = true)} />
  </div>
  <EndCallDialog bind:open={ending} {room} {elapsed} onchanged={refresh} />
  {#if !lawyer}<SwitchNotice {room} now={now.value} />{/if}
{:else if room.status === 'ended'}
  <SiteHeader variant="minimal" />
  <main class="center"><EndScreen {room} ai={endAi} /></main>
{:else if lawyer}
  <RoomHeader {room} now={now.value} />
  <main class="center">
    <p class="starting" role="status">{startError ? t(startError) : t('room.lawyer.starting')}</p>
  </main>
{:else}
  <SiteHeader variant="minimal" />
  <main class="center"><WaitingScreen {room} extra={waitingExtra} onchanged={refresh} /></main>
{/if}

<style>
  .live { min-height: 100vh; display: flex; flex-direction: column; }
  .center { flex: 1 1 auto; display: flex; }
  .starting { margin: auto; padding: var(--space-7) var(--space-4); color: var(--muted); font-size: var(--fs-lead-s); }
</style>
