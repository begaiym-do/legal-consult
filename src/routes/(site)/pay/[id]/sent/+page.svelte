<script>
  import ReceiptSent from '#lib/features/payment/ReceiptSent.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('pay.sent.title')}</title></svelte:head>

<ReceiptSent {...data.sent} />
