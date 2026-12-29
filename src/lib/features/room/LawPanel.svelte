<script>
  // "Law" (Main): the lawyer pastes a link from cbd.minjust.gov.kg, the client gets a card "Open".
  import { enhance } from '$app/forms';
  import { externalLinks } from '#config/security.js';
  import Button from '#lib/components/ui/Button.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import LawCard from './LawCard.svelte';
  import { roomAction } from './room-action.js';

  /** @type {{ room: any, onchanged: () => void }} */
  let { room, onchanged } = $props();
  const { t } = useI18n();
  const lawyer = $derived(room.role === 'lawyer');
  let error = $state('');
  let busy = $state(false);
</script>

<div class="law">
  <div>
    <h2>{t('room.tabs.law')}</h2>
    <p class="lead">{t('room.law.lead')}</p>
  </div>
  {#if lawyer}
    <form method="POST" action="?/addLaw" use:enhance={roomAction({ onchanged, onerror: (k) => (error = k), onbusy: (b) => (busy = b) })}>
      <div class="field"><TextField label={t('room.law.add.label')} name="url" inputmode="url" placeholder={t('room.law.add.placeholder')} required error={error ? t(error) : undefined} /></div>
      <div class="send"><Button variant="outline" type="submit" disabled={busy}>{t('room.law.add.submit')}</Button></div>
    </form>
  {/if}
  {#if room.laws.length}
    <div class="list">
      <span class="count">{t('room.law.list', { n: room.laws.length })}</span>
      {#each room.laws as law (law.id)}
        <LawCard {law} canRemove={lawyer} {onchanged} />
      {/each}
    </div>
  {:else}
    <p class="empty">{t(lawyer ? 'room.law.emptyLawyer' : 'room.law.emptyClient')}</p>
  {/if}
  <div class="search">
    <Button variant="outline" full icon="search" iconEnd="external" href={externalLinks.minjust} target="_blank" rel="noopener noreferrer">{t('room.law.search')}</Button>
  </div>
</div>

<style>
  .law { flex: 1 1 auto; display: flex; flex-direction: column; gap: var(--space-4); }
  h2 { margin: 0; font-size: var(--fs-h3-l); }
  .lead { margin: 2px 0 0; font-size: var(--fs-small); color: var(--muted); }
  form { display: flex; flex-direction: column; gap: var(--space-2); }
  .field { min-width: 0; }
  .send :global(.btn) { width: 100%; }
  @media (max-width: 900px) {
    form { flex-direction: row; align-items: flex-start; }
    .field { flex: 1 1 auto; }
    .send { padding-top: 29px; }
    .send :global(.btn) { width: auto; }
  }
  .list { display: flex; flex-direction: column; gap: 10px; }
  .count { font-size: var(--fs-xs); font-weight: 600; color: var(--muted); letter-spacing: 0.04em; text-transform: uppercase; }
  .empty { margin: 0; font-size: var(--fs-note); color: var(--muted); }
  .search { margin-top: auto; }
</style>
