<script>
  // The checked document on its own page: 'Print or save as PDF' uses the browser's print.
  import SiteHeader from '#lib/components/layout/SiteHeader.svelte';
  import DocumentText from '#lib/components/shared/DocumentText.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{data.title}</title></svelte:head>

<div class="no-print"><SiteHeader variant="minimal" /></div>
<main class="page">
  <div class="tools no-print">
    <a class="back" href="/room/{data.slug}">{t('summary.client.back')}</a>
    <Button variant="strong" icon="file" onclick={() => window.print()}>{t('summary.client.print')}</Button>
  </div>
  <h1>{data.title}</h1>
  <article class="paper"><DocumentText text={data.document} /></article>
</main>

<style>
  .page { width: min(100%, 820px); margin: 0 auto; padding: var(--space-5); box-sizing: border-box; display: flex; flex-direction: column; gap: var(--space-4); }
  .tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }
  .back { color: var(--primary); font-weight: 600; font-size: var(--fs-note); min-height: var(--tap-min); display: inline-flex; align-items: center; }
  h1 { margin: 0; font-size: var(--fs-h1-s); }
  .paper { padding: var(--space-6); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); }
  @media (max-width: 480px) { .paper { padding: var(--space-4); } }
  @media print {
    .no-print { display: none !important; }
    .page { padding: 0; }
    .paper { border: 0; padding: 0; background: none; }
  }
</style>
