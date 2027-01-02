<script>
  // Top banner of the personal cabinet (ClientAccount): booking is open, with the booking button, or the
  // receipt is on check, with a button that stays closed until the lawyer confirms.
  import BookButton from '#lib/components/blocks/BookButton.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatDate, formatPaymentCode } from '#lib/logic/format.js';

  /** @type {{ kind: 'open' | 'pending', first?: boolean, pending?: { startsAt: string, code: string } | null }} */
  let { kind, first = false, pending = null } = $props();
  const { t, lang } = useI18n();
</script>

<section class="banner {kind}" aria-labelledby="banner-t">
  <div class="text">
    <h2 id="banner-t">{t(`account.${kind}.title`)}</h2>
    {#if kind === 'open'}
      <p>{t(first ? 'account.open.first' : 'account.open.text')}</p>
    {:else if pending}
      <p>{t('account.pending.text', { day: formatDate(new Date(pending.startsAt), lang()), code: formatPaymentCode(pending.code) })}</p>
    {/if}
  </div>
  {#if kind === 'open'}
    <BookButton />
  {:else}
    <span class="closed" aria-disabled="true">{t('account.pending.button')}</span>
  {/if}
</section>

<style>
  .banner {
    display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-5); padding: var(--space-5) 28px;
    border-radius: var(--radius-xl); border: 1px solid;
  }
  .open { background: var(--accent-soft); border-color: var(--ok-line); }
  .pending { background: var(--warn-bg); border-color: var(--warn-line); color: var(--warn-text); }
  .text { flex: 1 1 360px; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
  h2 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-h3-l); font-weight: 700; color: var(--text); }
  p { margin: 0; font-size: var(--fs-body); }
  .closed {
    min-height: var(--control-l); padding: 0 var(--space-5); border-radius: var(--radius-m); background: var(--surface);
    border: 1px solid var(--warn-line); color: var(--muted); font-size: var(--fs-body); font-weight: 600;
    display: inline-flex; align-items: center;
  }
  @media (max-width: 600px) {
    .banner { padding: var(--space-4); }
    .banner > :global(:last-child) { width: 100%; justify-content: center; text-align: center; }
    .closed { padding-block: var(--space-2); }
  }
</style>
