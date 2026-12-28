<script>
  // Agreement box under the times: short terms and the full text in a scroll box.
  import business from '#config/business.js';
  import Icon from '#lib/components/ui/Icon.svelte';
  import ContentPage from '#lib/features/pages/ContentPage.svelte';
  import { formatNumber } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ agreement: { parts: any[], fallback?: boolean } | null }} */
  let { agreement } = $props();
  const { t } = useI18n();
</script>

<div class="box">
  <div class="head">
    <span class="icon"><Icon name="file" size={22} /></span>
    <div>
      <p class="title">{t('book.agreement.title')}</p>
      <p class="terms">{t('book.agreement.terms', { price: formatNumber(business.pricePerMinute) })}</p>
    </div>
  </div>
  {#if agreement}
    <div class="text" tabindex="0" role="region" aria-label={t('book.agreement.heading')}>
      <ContentPage parts={agreement.parts} fallback={agreement.fallback} />
    </div>
  {/if}
</div>

<style>
  .box { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-m); background: var(--primary-soft); }
  .head { display: flex; gap: var(--space-3); align-items: flex-start; }
  .icon { flex: none; margin-top: 2px; color: var(--primary); }
  .title { margin: 0 0 2px; font-weight: 600; }
  .terms { margin: 0; font-size: var(--fs-note); color: var(--muted); }
  .text { max-height: 200px; overflow-y: auto; border-radius: var(--radius-s); background: var(--surface); border: 1px solid var(--line); font-family: var(--font-serif); font-size: var(--fs-note); }
  .text :global(.content) { max-width: none; margin: 0; padding: var(--space-3) var(--space-4); }
</style>
