<script>
  // The offline page (stage 14): the phone app shows it when a page cannot load. Nothing personal is kept offline.
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  const { t } = useI18n();
</script>

<section class="box" aria-labelledby="offline-title">
  <Icon name="wifi" size={32} />
  <h1 id="offline-title">{t('offline.title')}</h1>
  <p>{t('offline.text')}</p>
  <Button variant="primary" onclick={() => location.reload()}>{t('offline.retry')}</Button>
</section>

<style>
  .box { max-width: 520px; margin: var(--space-6) auto; padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-3); }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2-s); }
  p { margin: 0; color: var(--muted); }
</style>
