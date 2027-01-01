<script>
  import { untrack } from 'svelte';
  // Cabinet → Payments (Payments, PaymentsUnpaid, PaymentsReject, PaymentsPhone). The lawyer finds the transfer
  // in their own bank by the code and confirms here; the site is not connected to any bank.
  import Icon from '#lib/components/ui/Icon.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import EmptyState from '#lib/components/ui/EmptyState.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import AmountChip from '#lib/features/payments/AmountChip.svelte';
  import DoneRow from '#lib/features/payments/DoneRow.svelte';
  import MarkPaidDialog from '#lib/features/payments/MarkPaidDialog.svelte';
  import PaymentCheck from '#lib/features/payments/PaymentCheck.svelte';
  import PaymentLine from '#lib/features/payments/PaymentLine.svelte';
  import PaymentTabs from '#lib/features/payments/PaymentTabs.svelte';
  import PaymentTotals from '#lib/features/payments/PaymentTotals.svelte';
  import RejectDialog from '#lib/features/payments/RejectDialog.svelte';
  import ReminderPanel from '#lib/features/payments/ReminderPanel.svelte';
  import ReviewCard from '#lib/features/payments/ReviewCard.svelte';
  import SentDialog from '#lib/features/payments/SentDialog.svelte';
  import UnpaidRow from '#lib/features/payments/UnpaidRow.svelte';
  import { receiptAt, rowView } from '#lib/features/payments/view.js';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t, lang } = useI18n();
  const now = new Date();
  const counts = $derived(Object.fromEntries(Object.entries(data.groups).map(([k, v]) => [k, v.length])));
  const review = $derived(data.groups.review);
  const open = $derived(data.tab === 'rejected' ? data.groups.rejected : data.groups.unpaid);

  // the chosen receipt and the chosen reminder; the letter's link picks one
  // read once: a later reload after a decision keeps the lawyer's own choice
  let pick = $state(/** @type {string | null} */ (untrack(() => data.selectedId)));
  const checked = $derived(review.find((p) => p.id === pick) ?? review[0] ?? null);
  const reminding = $derived(open.find((p) => p.id === pick) ?? open[0] ?? null);
  const focus = $derived(data.fromLetter && checked?.id === data.selectedId);

  let rejectOpen = $state(false);
  let markFor = $state(/** @type {any} */ (null));
  let markOpen = $state(false);
  let sent = $state(/** @type {any} */ (null));
  let sentOpen = $state(false);
  let error = $state('');

  /** @param {any} d */
  function done(d) {
    error = '';
    pick = null;
    if (d?.message) { sent = d; sentOpen = true; }
  }
  /** @param {any} d */
  const failed = (d) => (error = d?.error ?? 'UNAVAILABLE');
</script>

<svelte:head><title>{t('payments.title')}</title></svelte:head>

<div class="page">
  <div class="top">
    <div class="title">
      <h1>{t('payments.title')}</h1>
      <p class="lead">{t('payments.lead')}</p>
    </div>
    <PaymentTotals totals={data.totals} />
  </div>

  <div class="wide"><Notice tone="note">{t('payments.bankNote')}</Notice></div>
  <p class="narrow hint"><Icon name="lock" size={18} />{t('payments.bankNote.short')}</p>

  {#if data.loadError}<FormMessage code={data.loadError} context="lawyer" />{/if}
  {#if data.missing}<Notice tone="info">{t('payments.missing')}</Notice>{/if}
  {#if error}<FormMessage code={error} context="lawyer" />{/if}

  <PaymentTabs tab={data.tab} {counts} />

  {#if data.tab === 'review'}
    {#if !review.length}
      <EmptyState title={t('payments.empty.review')} image={false} />
    {:else}
      <div class="split wide-flex">
        <section aria-label={t('payments.list.review')} class="list">
          {#each review as p (p.id)}
            {@const v = rowView(p, t, lang())}
            <button type="button" class="row" aria-pressed={checked?.id === p.id} onclick={() => (pick = p.id)}>
              <PaymentLine code={v.code} codeLabel={t('payments.code')} client={v.client} sub={v.consultation} due={v.due} dueSub={receiptAt(p.submittedAt, t, lang())}>
                {#snippet chip()}<AmountChip amount={p.amount} transferAmount={p.transferAmount} />{/snippet}
              </PaymentLine>
            </button>
          {/each}
        </section>
        {#if checked}
          {#key checked.id}
            <PaymentCheck p={checked} {focus} onresult={done} onerror={failed} onreject={() => (rejectOpen = true)} />
          {/key}
        {/if}
      </div>
      <section aria-label={t('payments.list.review')} class="list narrow-flex">
        {#each review as p (p.id)}
          <ReviewCard {p} selected={checked?.id === p.id} focus={focus && checked?.id === p.id} onselect={() => (pick = p.id)}
            onresult={done} onerror={failed} onreject={() => { pick = p.id; rejectOpen = true; }} />
        {/each}
      </section>
      {#if checked}
        {#key checked.id}<RejectDialog bind:open={rejectOpen} p={checked} max={data.messageMax} onresult={done} />{/key}
      {/if}
    {/if}
  {:else if data.tab === 'unpaid' || data.tab === 'rejected'}
    {#if !open.length}
      <EmptyState title={t(`payments.empty.${data.tab}`)} image={false} />
    {:else}
      <div class="split">
        <section aria-label={t(`payments.list.${data.tab}`)} class="list">
          {#each open as p (p.id)}
            <UnpaidRow {p} {now} selected={reminding?.id === p.id} onremind={() => (pick = p.id)}
              onmark={() => { markFor = p; markOpen = true; }} />
          {/each}
        </section>
        {#if reminding}
          {#key reminding.id}<ReminderPanel p={reminding} max={data.messageMax} />{/key}
        {/if}
      </div>
    {/if}
  {:else}
    {#if !data.groups.done.length}
      <EmptyState title={t('payments.empty.done')} image={false} />
    {:else}
      <section aria-label={t('payments.list.done')} class="list">
        {#each data.groups.done as p (p.id)}<DoneRow {p} />{/each}
      </section>
    {/if}
  {/if}
</div>

{#if markFor}
  {#key markFor.id}<MarkPaidDialog bind:open={markOpen} p={markFor} onresult={done} />{/key}
{/if}
{#if sent}<SentDialog bind:open={sentOpen} done={sent.done} client={sent.client} message={sent.message} />{/if}

<style>
  .page { display: flex; flex-direction: column; gap: 18px; }
  .top { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 20px; }
  .title { flex: 1 1 320px; min-width: 0; }
  h1 { margin: 0; font-size: var(--fs-h1-s); line-height: 1.15; }
  .lead { margin: var(--space-1) 0 0; color: var(--muted); }
  .hint { margin: 0; color: var(--muted); font-size: var(--fs-small); gap: var(--space-2); align-items: flex-start; }
  .split { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
  .list { flex: 3 1 600px; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
  .row {
    width: 100%; box-sizing: border-box; padding: var(--space-4) 18px; border-radius: var(--radius-card-s); border: 1px solid var(--line);
    background: var(--surface); color: var(--text); text-align: left; font: inherit; cursor: pointer;
  }
  .row[aria-pressed='true'] { border: 2px solid var(--primary); padding: 15px 17px; }
  .narrow, .narrow-flex { display: none; }
  @media (max-width: 600px) {
    .wide, .wide-flex { display: none; }
    .narrow { display: flex; }
    .narrow-flex { display: flex; }
    .title .lead { display: none; }
    .list { flex-basis: 100%; }
  }
</style>
