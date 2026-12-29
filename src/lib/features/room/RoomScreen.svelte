<script>
  // The consultation itself (Main on a computer, Phone on a phone). Computer: video | document | law.
  // Phone (≤ 900 px): video strip on top, tabs Document / Law / Video, buttons at the bottom.
  // One set of panels for both: the phone only hides the tabs that are not chosen.
  import Tabs from '#lib/components/ui/Tabs.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import CallControls from './CallControls.svelte';
  import ConnectionMenu from './ConnectionMenu.svelte';
  import DocumentPanel from './DocumentPanel.svelte';
  import LawPanel from './LawPanel.svelte';
  import VideoTiles from './VideoTiles.svelte';

  /**
   * @type {{ room: any, connection?: { main: string | null, backup: string | null } | null,
   *   onchanged: () => void, onend: () => void }}
   */
  let { room, connection = null, onchanged, onend } = $props();
  const { t } = useI18n();
  let tab = $state('doc');
  const lawyer = $derived(room.role === 'lawyer');
  const other = $derived(lawyer ? room.clientName : room.lawyerName);
  const short = $derived(String(other).split(' ')[0]);
  const tabs = $derived([
    { id: 'doc', label: t('room.tabs.doc') },
    { id: 'law', label: t('room.tabs.law') },
    { id: 'video', label: t('room.tabs.video') }
  ]);
</script>

{#snippet connectionMenu()}
  {#if lawyer && connection}<ConnectionMenu {room} {connection} {onchanged} />{/if}
{/snippet}

<div class="screen">
  <div class="strip phone"><VideoTiles name={other} {short} strip /></div>
  <div class="tabs phone"><Tabs {tabs} bind:selected={tab} label={t('room.tabs.label')} idPrefix="room-tab" /></div>

  <section class="col video" class:active={tab === 'video'} id="room-tab-video-panel" aria-label={t('room.video.label')}>
    <VideoTiles name={other} {short} />
    <p class="note" role="status">{t('room.video.notReady')}</p>
    <div class="desk"><CallControls {onend} connection={connectionMenu} /></div>
    <div class="phone">{@render connectionMenu()}</div>
  </section>

  <div class="col doc" class:active={tab === 'doc'} id="room-tab-doc-panel">
    <DocumentPanel {room} {onchanged} />
  </div>

  <aside class="col law" class:active={tab === 'law'} id="room-tab-law-panel" aria-label={t('room.tabs.law')}>
    <LawPanel {room} {onchanged} />
  </aside>

  <div class="bar phone"><CallControls bar {onend} /></div>
</div>

<style>
  .screen { flex: 1 1 auto; display: flex; flex-wrap: wrap; gap: 20px; padding: 20px var(--space-5) var(--space-5); align-items: stretch; }
  .col { min-width: 0; display: flex; flex-direction: column; gap: 14px; }
  .video { flex: 1 1 280px; }
  .doc { flex: 2 1 560px; }
  .law { flex: 1 1 280px; padding: var(--space-4) 20px 20px; border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); }
  .desk { margin-top: auto; }
  .note { margin: 0; padding: 10px var(--space-3); border-radius: var(--radius-m); background: var(--surface-2); color: var(--muted); font-size: var(--fs-xs); line-height: 1.4; }
  .phone { display: none; }

  @media (max-width: 900px) {
    .screen { flex-direction: column; flex-wrap: nowrap; gap: var(--space-3); padding: var(--space-3) var(--space-4) 0; }
    .phone { display: block; }
    .desk { display: none; }
    .col { flex: 1 1 auto; }
    .col:not(.active) { display: none; }
    .video :global(.tiles) { display: none; }
    .bar { position: sticky; bottom: 0; margin: 0 calc(-1 * var(--space-4)); padding: var(--space-3) var(--space-4); background: var(--surface); border-top: 1px solid var(--line); }
  }
</style>
