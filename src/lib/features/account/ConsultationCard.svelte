<script>
  // One consultation in the list of the personal cabinet: topic, when and how long, the label, the amount with the payment
  // code, the consultation document and the receipt the client sent.
  import Button from '#lib/components/ui/Button.svelte';
  import Chip from '#lib/components/ui/Chip.svelte';
  import site from '#config/site.js';
  import { useI18n } from '#lib/i18n/context.js';
  import { consultationLabel, isAhead } from '#lib/logic/account.js';
  import { formatDate, formatMoney, formatPaymentCode, formatTime } from '#lib/logic/format.js';

  /** @type {{ c: Awaited<ReturnType<typeof import('#lib/server/db/client-account.js').clientConsultations>>[number] }} */
  let { c } = $props();
  const { t, tp, lang } = useI18n();
  const label = $derived(consultationLabel(c));
  const at = $derived(new Date(c.startsAt));
  const cancelled = $derived(c.status === 'cancelled');
  const toPay = $derived(['unpaid', 'rejected'].includes(String(c.payment?.status)));
  const again = $derived(c.payment?.status === 'rejected');
  const ahead = $derived(isAhead(c) && c.status !== 'live');
  const title = $derived(c.topic || t('account.noTopic'));
</script>

<article class="card">
  <div class="head">
    <div class="what">
      <h3>{title}</h3>
      <span class="meta">{formatDate(at, lang())}, {formatTime(at, lang())} · {tp('account.minutes', c.minutes)} · {site.lawyerName[lang()] ?? site.lawyerName.ru}</span>
    </div>
    <Chip tone={label.tone}>{t(`account.status.${label.key}`)}</Chip>
  </div>
  {#if ahead}
    <div class="row"><Button icon="file" href="/account/documents/{c.id}">{t('account.myDocs', { count: c.documents })}</Button></div>
  {:else if !cancelled && (c.payment || c.docUrl || c.summarySent)}
    {#if c.payment}<span class="sum">{t('account.amount', { amount: formatMoney(c.payment.amount), code: formatPaymentCode(c.payment.code) })}</span>{/if}
    <div class="row">
      {#if toPay}<Button variant="strong" href="/pay/{c.payment?.id}">{t(again ? 'account.payAgain' : 'account.pay')}</Button>{/if}
      {#if c.summarySent}<Button href="/room/{c.slug}">{t('account.summary')}</Button>{/if}
      {#if c.docUrl}
        <Button icon="file" href={c.docUrl} target="_blank" rel="noopener noreferrer">
          {c.topic ? t('account.doc', { title: c.topic }) : t('account.docPlain')}
        </Button>
      {/if}
      {#if c.payment?.hasReceipt}
        <Button href="/account/receipt/{c.payment.id}" target="_blank" rel="noopener noreferrer">{t('account.receipt')}</Button>
      {/if}
    </div>
  {/if}
</article>

<style>
  .card {
    padding: 18px var(--space-5); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line);
    display: flex; flex-direction: column; gap: 14px;
  }
  .head { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--space-3); }
  .what { flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; line-height: 1.35; }
  h3 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-lead); font-weight: 700; }
  .meta { font-size: var(--fs-note); color: var(--muted); }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
  .sum { font-size: var(--fs-note); color: var(--muted); }
  @media (max-width: 600px) {
    .row { flex-direction: column; align-items: stretch; }
    .card :global(.btn) { width: 100%; justify-content: center; white-space: normal; text-align: center; }
  }
</style>
