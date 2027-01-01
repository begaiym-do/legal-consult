<script>
  // Payment page (PayUpload, PayPhone): what to pay, the requisites with the code, the receipt.
  import RequisitesCard from '#lib/components/shared/RequisitesCard.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import PaymentSummary from '#lib/features/payment/PaymentSummary.svelte';
  import ReceiptUpload from '#lib/features/payment/ReceiptUpload.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
  const p = $derived(data.payment);
</script>

<svelte:head><title>{t('pay.title')}</title></svelte:head>

<section class="pay">
  <header>
    <h1>{t('pay.title')}</h1>
    <p class="lead">{t('pay.lead')}</p>
  </header>
  {#if p.status === 'rejected'}
    <Notice tone="warn" title={t('pay.rejected.title')}>
      {t(`pay.rejected.${p.rejectReason ?? 'other'}`)}
      {#if p.rejectNote}{' '}{t('pay.rejected.note', { note: p.rejectNote })}{/if}
    </Notice>
  {/if}
  <div class="grid">
    <div class="col">
      <PaymentSummary amount={p.amount} consultation={p.consultation} />
      <div class="card">
        {#if data.requisites}
          <RequisitesCard details={data.requisites} paymentCode={p.code} />
        {:else}
          <Notice tone="warn">{t('pay.noRequisites')}</Notice>
        {/if}
      </div>
    </div>
    <ReceiptUpload amount={p.amount} minDate={data.minDate} today={data.today} error={form?.field ?? null} />
  </div>
</section>

<style>
  .pay { width: min(100%, 1180px); margin: 0 auto; padding: var(--space-6) var(--space-5) var(--space-7); box-sizing: border-box; display: flex; flex-direction: column; gap: var(--space-5); }
  header { display: flex; flex-direction: column; gap: var(--space-2); }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h1-s); }
  .lead { margin: 0; color: var(--muted); font-size: var(--fs-lead-s); }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); align-items: start; }
  .col { display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; }
  .card { padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); }
  @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
  @media (max-width: 600px) {
    .pay { padding: var(--space-4) var(--space-4) 0; gap: var(--space-4); }
    h1 { font-size: var(--fs-h1-s); }
    .lead { display: none; }
    .card { padding: 0; background: transparent; border: 0; }
  }
</style>
