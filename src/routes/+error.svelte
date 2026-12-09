<script>
  import { page } from '$app/state';
  import { useI18n } from '#lib/i18n/context.js';
  const { t } = useI18n();
</script>

<svelte:head><title>{page.status === 404 ? t('error.notFound') : t('error.generic')}</title></svelte:head>

<div class="error">
  <h1>{page.status === 404 ? t('error.notFound') : t('error.generic')}</h1>
  <a href="/">{t('error.toHome')}</a>
</div>

<style>
  .error { max-width: var(--text-max); margin: 0 auto; padding: var(--space-7) var(--space-5); }
  h1 { font-size: var(--fs-h2); }
  a { min-height: var(--tap-min); display: inline-flex; align-items: center; }
</style>
