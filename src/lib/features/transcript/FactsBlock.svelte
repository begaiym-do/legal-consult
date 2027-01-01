<script>
  // Facts from the conversation (AI page 7, live-notes) under the lawyer's video. Only the lawyer sees them.
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ store: import('./store.svelte.js').TranscriptStore }} */
  let { store } = $props();
  const { t } = useI18n();
</script>

{#if store.facts.length}
  <section class="card" aria-labelledby="facts-title">
    <div class="head"><h2 id="facts-title">{t('transcript.facts.title')}</h2><AiBadge text={t('transcript.facts.badge')} /></div>
    <ul>{#each store.facts as fact (fact.id)}<li>{fact.text}</li>{/each}</ul>
    <p class="note">{t('transcript.facts.check')}</p>
  </section>
{/if}

<style>
  .card { padding: var(--space-4); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-2); }
  .head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
  h2 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-body); font-weight: 700; }
  ul { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 4px; font-size: var(--fs-note); line-height: 1.45; }
  .note { margin: 0; font-size: var(--fs-xs); color: var(--muted); }
</style>
