<script>
  // Booking closed until the last consultation is paid (BookLocked): amount and payment code, when known.
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import { formatDate, formatMoney, formatPaymentCode } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ locked: { paymentId?: string, startsAt?: string, minutes?: number, amount?: number, paymentCode?: string, status?: string } }} */
  let { locked } = $props();
  const { t, lang } = useI18n();
  const known = $derived(Boolean(locked.amount && locked.paymentCode));
</script>

<section class="locked" aria-labelledby="locked-title">
  <h2 id="locked-title">{t('book.locked.title')}</h2>
  {#if known}
    <p>{t('book.locked.text', { day: locked.startsAt ? formatDate(new Date(locked.startsAt), lang()) : '', minutes: locked.minutes, amount: formatMoney(locked.amount) })}</p>
    {#if locked.status === 'rejected'}<Notice tone="warn">{t('book.locked.rejected')}</Notice>{/if}
    {#if locked.status === 'pending'}<Notice tone="info">{t('book.locked.waiting')}</Notice>{/if}
    <div class="sums">
      <div><span class="label">{t('book.locked.amount')}</span><span class="value">{formatMoney(locked.amount)}</span></div>
      <div><span class="label">{t('book.locked.code')}</span><span class="value code">{formatPaymentCode(locked.paymentCode)}</span></div>
    </div>
    {#if locked.status !== 'pending' && locked.paymentId}
      <div><Button variant="primary" size="l" href="/pay/{locked.paymentId}">{t('book.locked.pay')}</Button></div>
    {/if}
  {:else}
    <p>{t('book.locked.textShort')}</p>
  {/if}
  {#if locked.status !== 'pending'}<p class="hint">{t('book.locked.pending')}</p>{/if}
</section>

<style>
  .locked { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-5); border-radius: var(--radius-xl); background: var(--warn-bg); border: 1px solid var(--warn-line); }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2-s); }
  p { margin: 0; }
  .sums { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
  .sums div { display: flex; flex-direction: column; gap: 2px; padding: var(--space-3) var(--space-4); border-radius: var(--radius-m); background: var(--surface); }
  .label { font-size: var(--fs-small); color: var(--muted); }
  .value { font-size: var(--fs-h3); font-weight: 700; font-variant-numeric: tabular-nums; }
  .code { font-family: var(--font-mono); letter-spacing: 0.05em; }
  .hint { color: var(--muted); font-size: var(--fs-small); }
  @media (max-width: 600px) { .locked { padding: var(--space-4); } .sums { grid-template-columns: 1fr; } }
</style>
