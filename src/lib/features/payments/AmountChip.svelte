<script>
  // The amount matches, or the client wrote another amount and the difference (Payments); short on a phone.
  import Chip from '#lib/components/ui/Chip.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatMoney, formatNumber } from '#lib/logic/format.js';
  import { amountDiff } from '#lib/logic/payments.js';

  /** @type {{ amount: number, transferAmount: number | null, short?: boolean }} */
  let { amount, transferAmount, short = false } = $props();
  const { t } = useI18n();
  const diff = $derived(amountDiff({ amount, transferAmount }));
</script>

{#if diff === 0}
  <Chip tone="ok">{t('payments.match')}</Chip>
{:else if diff !== null}
  <Chip tone="warn">
    {#if short}{t('payments.diff.short', { amount: formatNumber(transferAmount ?? 0) })}
    {:else}{t(diff < 0 ? 'payments.diff.less' : 'payments.diff.more', { amount: formatNumber(transferAmount ?? 0), diff: formatMoney(Math.abs(diff)) })}{/if}
  </Chip>
{/if}
