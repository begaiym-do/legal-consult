<script>
  // The three boxes at the top of Payments: waiting for the check, not paid, confirmed this month.
  import { useI18n } from '#lib/i18n/context.js';
  import { formatMoney } from '#lib/logic/format.js';

  /** @type {{ totals: { review: { count: number, sum: number }, open: { count: number, sum: number }, month: { count: number, sum: number }, monthIndex: number } }} */
  let { totals } = $props();
  const { t } = useI18n();
  const boxes = $derived([
    { label: t('payments.total.review'), v: totals.review },
    { label: t('payments.total.open'), v: totals.open },
    { label: t(`payments.total.month.${totals.monthIndex}`), v: totals.month }
  ]);
</script>

<div class="totals">
  {#each boxes as b (b.label)}
    <div class="box">
      <span class="label">{b.label}</span>
      <span class="value">{t('payments.total.value', { count: b.v.count, sum: formatMoney(b.v.sum) })}</span>
    </div>
  {/each}
</div>

<style>
  .totals { display: flex; flex-wrap: wrap; gap: var(--space-3); }
  .box { min-width: 170px; padding: var(--space-3) var(--space-4); border-radius: var(--radius-card-s); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; line-height: 1.3; }
  .label { font-size: var(--fs-small); color: var(--muted); }
  .value { font-size: var(--fs-h3); font-weight: 700; font-variant-numeric: tabular-nums; }
  @media (max-width: 600px) { .totals { display: none; } }
</style>
