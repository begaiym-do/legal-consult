<script>
  // Top banner of the personal cabinet (ClientAccount + sketch A): booking is open; the receipt is on check (the button
  // stays closed until the lawyer confirms); the booked banner with an add-documents button; the pay banner.
  import BookButton from '#lib/components/blocks/BookButton.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatDate, formatMoney, formatPaymentCode, formatTime } from '#lib/logic/format.js';

  /**
   * @type {{ kind: 'open' | 'pending' | 'booked' | 'pay', first?: boolean,
   *   pending?: { startsAt: string, code: string } | null,
   *   booked?: { id: string, startsAt: string } | null,
   *   pay?: { id: string, amount: number, startsAt: string | null, code: string | null } | null }}
   */
  let { kind, first = false, pending = null, booked = null, pay = null } = $props();
  const { t, lang } = useI18n();
  const day = (iso) => formatDate(new Date(iso), lang());
  const title = $derived(kind === 'booked' && booked
    ? t('account.booked.title', { day: day(booked.startsAt), time: formatTime(new Date(booked.startsAt), lang()) })
    : t(`account.${kind}.title`));
</script>

<section class="banner {kind}" aria-labelledby="banner-t">
  <div class="text">
    <h2 id="banner-t">{title}</h2>
    {#if kind === 'open'}
      <p>{t(first ? 'account.open.first' : 'account.open.text')}</p>
    {:else if kind === 'pending' && pending}
      <p>{t('account.pending.text', { day: day(pending.startsAt), code: formatPaymentCode(pending.code) })}</p>
    {:else if kind === 'booked'}
      <p>{t('account.booked.text')}</p>
    {:else if kind === 'pay' && pay}
      <p>{pay.startsAt && pay.code
        ? t('account.pay.text', { day: day(pay.startsAt), amount: formatMoney(pay.amount), code: formatPaymentCode(pay.code) })
        : t('account.toPay', { amount: formatMoney(pay.amount) })}</p>
    {/if}
  </div>
  {#if kind === 'open'}
    <BookButton />
  {:else if kind === 'booked' && booked}
    <Button size="l" href="/account/documents/{booked.id}">{t('account.booked.docs')}</Button>
  {:else if kind === 'pay' && pay}
    <Button variant="strong" size="l" href="/pay/{pay.id}">{t('account.pay.button')}</Button>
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
  .pending, .pay { background: var(--warn-bg); border-color: var(--warn-line); color: var(--warn-text); }
  .booked { background: var(--primary-soft); border-color: var(--line); }
  .text { flex: 1 1 360px; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
  h2 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-h3-l); font-weight: 700; color: var(--text); }
  p { margin: 0; font-size: var(--fs-body); }
  .booked p { color: var(--text); }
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
