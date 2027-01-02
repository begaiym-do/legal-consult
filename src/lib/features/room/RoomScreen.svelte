<script>
  // The consultation itself (Main on a computer, Phone on a phone). Computer: video | document | law.
  // Phone (≤ 900 px): video strip on top, tabs Document / Law / Video, buttons at the bottom.
  // One set of panels for both: the phone only hides the tabs that are not chosen.
  // panels (stage 8b, approved sketch): tabs of other features. With any of them the computer shows the video on
  // the left and one panel with tabs on the right (lawyer: transcript / document / laws; client: document / law /
  // subtitles); without them the room is as before.
  // The call itself is in exactly one place (MediaQuery), so a frame never joins twice.
  import { MediaQuery } from 'svelte/reactivity';
  import Tabs from '#lib/components/ui/Tabs.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import AudioSuggest from './AudioSuggest.svelte';
  import CallControls from './CallControls.svelte';
  import CallNote from './CallNote.svelte';
  import MediaProblem from '#lib/components/call/MediaProblem.svelte';
  import CallStage from './CallStage.svelte';
  import ConnectionMenu from './ConnectionMenu.svelte';
  import DocumentPanel from './DocumentPanel.svelte';
  import LawPanel from './LawPanel.svelte';
  import RemoteAudio from './RemoteAudio.svelte';
  import WhatsAppCard from './WhatsAppCard.svelte';

  /**
   * @type {{ room: any, call: import('#lib/components/call/call.svelte.js').VideoCall, now: number, connection?: any,
   *   onchanged: () => void, onend: () => void, videoExtra?: import('svelte').Snippet<[any, any, () => void]>,
   *   panels?: Array<{ id: string, label: string, ai?: boolean, first?: boolean, content: import('svelte').Snippet<[any, any, () => void, (tab: string) => void]> }>,
   *   lawExtra?: import('svelte').Snippet<[any, () => void]> }}
   * lawExtra(room, onchanged): a block above the law links (stage 8c: the AI law search)
   */
  let { room, call, now, connection = null, onchanged, onend, videoExtra, panels = [], lawExtra } = $props();
  const phone = new MediaQuery('max-width: 900px');
  const { t } = useI18n();
  // svelte-ignore state_referenced_locally
  let tab = $state(panels.find((p) => p.first)?.id ?? 'doc');
  const tabbed = $derived(panels.length > 0);
  const before = $derived(panels.filter((p) => p.first));
  const after = $derived(panels.filter((p) => !p.first));
  const lawyer = $derived(room.role === 'lawyer');
  const other = $derived(lawyer ? room.clientName : room.lawyerName);
  const short = $derived(String(other).split(' ')[0]);
  const daily = $derived(call.status === 'daily');
  const ownButtons = $derived(!['frame', 'whatsapp'].includes(call.status));
  const slowFor = $derived(call.poorSince ? Math.floor((now - call.poorSince) / 1000) : 0);
  const suggest = $derived(
    lawyer && connection?.suggestAudio && daily && !call.audioOnly && slowFor >= (connection?.suggestAfterSeconds ?? 30)
  );
  const toggle = (what) => call.toggle(what);
  // a panel may open another tab (stage 12: 'Copy to document' opens the document)
  /** @param {string} id */
  const show = (id) => (tab = id);
  const panelTabs = $derived([
    ...before.map((p) => ({ id: p.id, label: p.label, ai: p.ai })),
    { id: 'doc', label: t('room.tabs.doc') },
    { id: 'law', label: t(lawyer && tabbed ? 'room.tabs.laws' : 'room.tabs.law') },
    ...after.map((p) => ({ id: p.id, label: p.label, ai: p.ai }))
  ]);
  const tabs = $derived([...panelTabs, { id: 'video', label: t('room.tabs.video') }]);
  // the computer has no «Video» tab: the video is always on the left
  $effect(() => {
    if (!phone.current && tab === 'video') tab = panelTabs[0].id;
  });
</script>

{#snippet connectionMenu()}
  {#if lawyer && connection}<ConnectionMenu {room} {connection} {onchanged} />{/if}
{/snippet}

{#if call.remote.audio}<RemoteAudio track={call.remote.audio} />{/if}

{#snippet extra(p)}
  <div class="col extra" class:active={tab === p.id} id="room-tab-{p.id}-panel">{@render p.content(room, call, onchanged, show)}</div>
{/snippet}

<div class="screen" class:tabbed>
  <div class="strip phone">{#if phone.current}<CallStage {call} {room} {other} {short} strip />{/if}</div>
  {#if phone.current}<div class="tabs"><Tabs {tabs} bind:selected={tab} label={t('room.tabs.label')} idPrefix="room-tab" /></div>{/if}

  <section class="col video" class:active={tab === 'video'} id="room-tab-video-panel" aria-label={t('room.video.label')}>
    {#if !phone.current}<CallStage {call} {room} {other} {short} />
    {:else if lawyer && call.status === 'whatsapp'}<WhatsAppCard name={other} phone={room.clientWhatsapp} />{/if}
    <CallNote {call} role={room.role} {other} />
    <MediaProblem kind={call.media} />
    {@render videoExtra?.(room, call, onchanged)}
    {#if suggest}<AudioSuggest seconds={slowFor} {onchanged} onwait={() => call.waitLonger()} />{/if}
    <div class="desk">
      <CallControls {onend} ontoggle={toggle} connection={connectionMenu} ready={daily} buttons={ownButtons}
        mic={call.mic} camera={call.camera} screen={call.screen} audioOnly={call.audioOnly} />
    </div>
    <div class="phone">{@render connectionMenu()}</div>
  </section>

  <div class="panel">
    {#if tabbed && !phone.current}<Tabs tabs={panelTabs} bind:selected={tab} label={t('room.tabs.label')} idPrefix="room-tab" />{/if}
    {#each before as p (p.id)}{@render extra(p)}{/each}
    <div class="col doc" class:active={tab === 'doc'} id="room-tab-doc-panel">
      <DocumentPanel {room} {onchanged} />
    </div>
    <aside class="col law" class:active={tab === 'law'} id="room-tab-law-panel" aria-label={t('room.tabs.law')}>
      {@render lawExtra?.(room, onchanged)}
      <LawPanel {room} {onchanged} />
    </aside>
    {#each after as p (p.id)}{@render extra(p)}{/each}
  </div>

  <div class="bar phone">
    <CallControls bar {onend} ontoggle={toggle} ready={daily} buttons={ownButtons}
      mic={call.mic} camera={call.camera} screen={call.screen} audioOnly={call.audioOnly} />
  </div>
</div>

<style>
  .screen { flex: 1 1 auto; display: flex; flex-wrap: wrap; gap: 20px; padding: 20px var(--space-5) var(--space-5); align-items: stretch; }
  .col { min-width: 0; display: flex; flex-direction: column; gap: 14px; }
  .video { flex: 1 1 280px; }
  .doc { flex: 2 1 560px; }
  .law { flex: 1 1 280px; padding: var(--space-4) 20px 20px; border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); }
  .desk { margin-top: auto; }
  .phone { display: none; }
  .panel { display: contents; }
  .tabbed .video { flex: 0 1 340px; }
  .tabbed .panel { flex: 1 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 14px; }
  .tabbed .panel .col { flex: 1 1 auto; }
  .tabbed .panel .col:not(.active) { display: none; }

  @media (max-width: 900px) {
    .screen { flex-direction: column; flex-wrap: nowrap; gap: var(--space-3); padding: var(--space-3) var(--space-4) 0; }
    .phone { display: block; }
    .desk { display: none; }
    .col { flex: 1 1 auto; }
    .panel, .tabbed .panel { display: contents; }
    .col:not(.active) { display: none; }
    .bar { position: sticky; bottom: 0; margin: 0 calc(-1 * var(--space-4)); padding: var(--space-3) var(--space-4); background: var(--surface); border-top: 1px solid var(--line); }
  }
</style>
