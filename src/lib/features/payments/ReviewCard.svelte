<script>
  // A receipt on a phone (PaymentsPhone): code with a copy button, amount and the check, the receipt,
  // confirm and not found right on the card.
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatMoney, formatPaymentCode } from '#lib/logic/format.js';
  import ActionForm from './ActionForm.svelte';
  import AmountChip from './AmountChip.svelte';
  import { rowView } from './view.js';

  /**
   * @type {{ p: import('#lib/server/db/payments.js').LawyerPayment, selected?: boolean, focus?: boolean,
   *   onselect: () => void, onresult: (d: any) => void, onerror: (d: any) => void, onreject: () => void }}
   */
  let { p, selected = false, focus = false, onselect, onresult, onerror, onreject } = $props();
  const { t, lang } = useI18n();
  const v = $derived(rowView(p, t, lang()));
  let copied = $state(false);
  /** @type {HTMLElement | undefined} */
  let card = $state();

  async function copy() {
    try {
      await navigator.clipboard.writeText(p.code);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      copied = false;
    }
  }

  $effect(() => {
    if (!focus || !card) return;
    card.scrollIntoView({ block: 'center' });
    card.querySelector('button[type="submit"]')?.focus();
  });
</script>

<article class:selected bind:this={card}>
  {#if !selected}<button type="button" class="stretch" aria-label="{t('payments.code')} {formatPaymentCode(p.code)} · {v.client}" onclick={onselect}></button>{/if}
  <div class="top">
    <div class="code">
      <span class="label">{t('payments.row.phone', { client: v.client, date: v.shortDay })}</span>
      <span class="value">{formatPaymentCode(p.code)}</span>
    </div>
    <Button variant="secondary" icon={copied ? 'check' : 'copy'} label="{copied ? t('ui.copied') : t('ui.copy')}: {t('payments.code')}" onclick={copy} />
  </div>
  <div class="sum">
    <span class="due">{formatMoney(p.amount)}</span>
    <AmountChip amount={p.amount} transferAmount={p.transferAmount} short />
  </div>
  {#if selected}
    {#if p.hasReceipt}
      <a class="receipt" href="/cabinet/payments/{p.id}/receipt" target="_blank" rel="noopener noreferrer">
        <Icon name="image" size={18} />{t('payments.receipt.view')}
      </a>
    {/if}
    <div class="pair">
      <ActionForm action="confirm" id={p.id} {onresult} {onerror}>
        {#snippet children(busy)}
          <Button variant="primary" size="l" full type="submit" disabled={busy}>{t('payments.confirm.short')}</Button>
        {/snippet}
      </ActionForm>
      <Button variant="secondary" size="l" full onclick={onreject}>{t('payments.reject.short')}</Button>
    </div>
  {/if}
</article>

<style>
  article { position: relative; padding: var(--space-4); border-radius: var(--radius-card-s); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-3); }
  .stretch { position: absolute; inset: 0; border: 0; border-radius: inherit; background: transparent; cursor: pointer; }
  .top :global(.btn) { position: relative; z-index: 1; }
  .selected { border: 2px solid var(--primary); }
  .top { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-3); }
  .code { display: flex; flex-direction: column; line-height: 1.2; min-width: 0; }
  .label { font-size: var(--fs-small); color: var(--muted); }
  .value { font-size: var(--fs-h2-s); font-weight: 700; letter-spacing: 0.04em; font-variant-numeric: tabular-nums; }
  .sum { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
  .due { font-size: var(--fs-name); font-weight: 700; font-variant-numeric: tabular-nums; }
  .receipt { min-height: var(--tap-min); display: inline-flex; align-items: center; gap: var(--space-2); color: var(--text); font-weight: 600; }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
</style>
