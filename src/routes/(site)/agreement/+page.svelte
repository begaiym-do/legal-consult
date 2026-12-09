<script>
  import ContentPage from '#lib/features/pages/ContentPage.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('legal.agreement')}</title></svelte:head>

<div class="legal"><h1>{t('legal.agreement')}</h1></div>
<ContentPage parts={data.parts} fallback={data.fallback} />

<style>
  .legal { width: 100%; max-width: var(--text-max); margin: 0 auto; padding: var(--space-7) var(--space-5) 0; }
  h1 { margin: 0; font-size: var(--fs-h2); }
</style>
