<script>
  // Price per full minute and «pay after the consultation». Price and currency from config/business.js.
  import { useI18n } from '#lib/i18n/context.js';
  const { t } = useI18n();
</script>

<p class="price">{t('price.line')}</p>

<style>
  .price { margin: 0; font-size: var(--fs-note); color: var(--muted); }
</style>
