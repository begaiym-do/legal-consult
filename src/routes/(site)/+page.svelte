<script>
  // Home page placeholder. The full Home screen (spec 3.0) is built in stage 3.
  import { useI18n } from '#lib/i18n/context.js';
  const { t } = useI18n();
</script>

<svelte:head><title>{t('home.title')}</title></svelte:head>

<section class="hero">
  <h1>{t('home.title')}</h1>
  <p>{t('home.lead')}</p>
</section>

<style>
  .hero { max-width: var(--content-max); margin: 0 auto; padding: var(--space-7) var(--space-6); }
  h1 { margin: 0 0 var(--space-4); font-size: var(--fs-h1); line-height: 1.08; }
  p { margin: 0; font-size: var(--fs-lead); color: var(--muted); max-width: 560px; }
  @media (max-width: 600px) { h1 { font-size: 36px; } }
</style>
