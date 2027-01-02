<script>
  // 'AI gist' in a card of an upcoming consultation (CabinetMain): 2-3 lines about the client's request.
  // data is the page's streamed map { consultation id: lines }; nothing shows while it loads or without lines.
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ item: { id: string }, data: Promise<Record<string, string[]> | null> | Record<string, string[]> | null }} */
  let { item, data } = $props();
  const { t } = useI18n();
</script>

{#await data then map}
  {#if map?.[item.id]?.length}
    <div class="gist">
      <span class="label"><Icon name="sparkle" size={14} />{t('assistant.gist')}</span>
      <span>{map[item.id].join(' ')}</span>
    </div>
  {/if}
{/await}

<style>
  .gist { padding: 10px 14px; border-radius: var(--radius-m); background: var(--ai-soft); border: 1px solid var(--ai-line); font-size: var(--fs-note); line-height: 1.45; display: flex; flex-direction: column; gap: 2px; }
  .label { display: flex; align-items: center; gap: 6px; color: var(--ai); font-weight: 600; }
</style>
