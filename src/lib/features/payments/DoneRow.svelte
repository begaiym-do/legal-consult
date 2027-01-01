<script>
  // A confirmed payment: when, with or without a receipt, and the receipt if there is one.
  import Chip from '#lib/components/ui/Chip.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatShortDate } from '#lib/logic/format.js';
  import PaymentLine from './PaymentLine.svelte';
  import { rowView } from './view.js';

  /** @type {{ p: import('#lib/server/db/payments.js').LawyerPayment }} */
  let { p } = $props();
  const { t, lang } = useI18n();
  const v = $derived(rowView(p, t, lang()));
  const sub = $derived(p.status === 'paid_no_receipt' ? t('payments.done.noReceipt')
    : p.decidedAt ? t('payments.done.confirmedAt', { date: formatShortDate(new Date(p.decidedAt), lang()) }) : '');
</script>

<article>
  <PaymentLine code={v.code} codeLabel={t('payments.code')} client={v.client} sub={v.consultation} due={v.due} dueSub={sub}>
    {#snippet chip()}<Chip tone="ok">{t('payments.done.chip')}</Chip>{/snippet}
  </PaymentLine>
  {#if p.hasReceipt}
    <a href="/cabinet/payments/{p.id}/receipt" target="_blank" rel="noopener noreferrer">{t('payments.receipt.view')}</a>
  {/if}
</article>

<style>
  article { padding: var(--space-4) 18px; border-radius: var(--radius-card-s); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-2); }
  a { align-self: flex-start; min-height: var(--tap-min); display: inline-flex; align-items: center; padding-left: 126px; color: var(--text); font-weight: 600; }
  @media (max-width: 600px) { a { padding-left: 0; } }
</style>
