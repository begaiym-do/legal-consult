<script>
  // Simple page: HTML parts (already safe, see markdown.js) and shared [[block:…]] blocks.
  import { blocks } from '#lib/components/blocks/registry.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ parts: Array<{ type: 'html', html: string } | { type: 'block', name: string }>, fallback?: boolean, cta?: boolean }} */
  let { parts, fallback = false, cta = false } = $props();
  const { t } = useI18n();
</script>

<article class="content">
  {#if fallback}
    <p class="note">{t('pages.kyMissing')}</p>
  {/if}
  {#each parts as part, i (i)}
    {#if part.type === 'html'}
      <!-- HTML is built from escaped text in markdown.js -->
      {@html part.html}
    {:else if blocks[part.name]}
      {#await blocks[part.name]() then mod}
        <mod.default />
      {/await}
    {/if}
  {/each}
  {#if cta}
    <p><a class="cta" href="/book">{t('cta.book')}</a></p>
  {/if}
</article>

<style>
  .content { width: 100%; max-width: var(--text-max); margin: 0 auto; padding: var(--space-7) var(--space-5); }
  .content :global(h2) { font-size: var(--fs-h2); margin: 0 0 var(--space-4); }
  .content :global(h3) { font-size: var(--fs-h3); margin: var(--space-5) 0 var(--space-2); }
  .content :global(p), .content :global(ul), .content :global(ol) { margin: 0 0 var(--space-4); }
  .content :global(img) { border-radius: var(--radius-l); border: 1px solid var(--line); }
  .note { padding: var(--space-3) var(--space-4); border-radius: var(--radius-m); background: var(--surface-2); font-size: var(--fs-note); }
  .cta {
    min-height: 56px; display: inline-flex; align-items: center; padding: 0 26px; border-radius: var(--radius-m);
    background: var(--accent); color: var(--on-accent); font-size: 17px; font-weight: 700; text-decoration: none;
  }
</style>
