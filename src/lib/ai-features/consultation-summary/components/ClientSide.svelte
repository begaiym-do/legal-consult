<script>
  // Right column of AI page 4: 'Your document' (the checked draft, printable) or the Google Document, and 'Payment'.
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { formatMoney } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ room: any, summary: any, payment: { id: string, amount: number, status: string } | null }} */
  let { room, summary, payment } = $props();
  const { t, tp } = useI18n();
  const draft = $derived(summary?.state === 'sent' && summary.document);
</script>

{#if draft || room.docUrl}
  <section class="card" aria-labelledby="sum-doc">
    <h2 id="sum-doc">{t('summary.client.docTitle')}</h2>
    {#if draft}
      <div class="doc">
        <span class="icon"><Icon name="file" size={22} /></span>
        <div><span class="name">{summary.documentTitle || room.topic}</span><span class="ok"><Icon name="check" size={14} />{t('summary.client.docChecked')}</span></div>
      </div>
      <p class="muted">{t('summary.client.docText')}</p>
      <Button variant="primary" full href="/room/{room.slug}/document">{t('summary.client.docOpen')}</Button>
    {/if}
    {#if room.docUrl}
      <Button variant={draft ? 'outline' : 'primary'} full iconEnd="external" href={room.docUrl} target="_blank" rel="noopener noreferrer">{t('summary.client.consultationDoc')}</Button>
    {/if}
  </section>
{/if}
{#if payment}
  <section class="card no-print" aria-labelledby="sum-pay">
    <h2 id="sum-pay">{t('summary.client.pay')}</h2>
    <p class="line"><span>{t('summary.client.payLine', { minutes: tp('room.duration', room.billedMinutes ?? 0), price: formatMoney(room.pricePerMinute) })}</span><b>{formatMoney(payment.amount)}</b></p>
    {#if payment.status === 'unpaid' || payment.status === 'rejected'}
      <Button variant="strong" full href="/pay/{payment.id}">{t('summary.client.payButton')}</Button>
    {:else}
      <p class="muted">{t(payment.status === 'pending' ? 'summary.client.paySent' : 'summary.client.paid')}</p>
    {/if}
  </section>
{/if}

<style>
  .card { padding: var(--space-5); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-3); }
  h2 { margin: 0; font-size: var(--fs-h3-l); }
  .doc { display: flex; gap: var(--space-3); align-items: center; }
  .doc > div { display: flex; flex-direction: column; min-width: 0; }
  .icon { width: 48px; height: 48px; border-radius: var(--radius-m); background: var(--primary-soft); color: var(--primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .name { font-weight: 600; overflow-wrap: anywhere; }
  .ok { display: inline-flex; align-items: center; gap: 4px; color: var(--accent); font-size: var(--fs-small); font-weight: 600; }
  .muted { margin: 0; color: var(--muted); font-size: var(--fs-note); }
  .line { margin: 0; display: flex; justify-content: space-between; gap: var(--space-3); color: var(--muted); }
  .line b { color: var(--text); }
  @media print { .no-print { display: none !important; } }
</style>
