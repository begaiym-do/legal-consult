<script>
  // The payment check panel (Payments): the code to look for, the client and the consultation, what the client wrote,
  // the receipt and what to find in the bank; then confirm («money arrived») or «not found».
  import Button from '#lib/components/ui/Button.svelte';
  import CopyField from '#lib/components/ui/CopyField.svelte';
  import InfoRow from '#lib/components/ui/InfoRow.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatDate, formatMoney, formatNumericDate, formatPaymentCode, formatPhone, formatTime } from '#lib/logic/format.js';
  import { siteDay } from '#lib/logic/site-time.js';
  import ActionForm from './ActionForm.svelte';
  import ReceiptFile from './ReceiptFile.svelte';

  /**
   * @type {{ p: import('#lib/server/db/payments.js').LawyerPayment, focus?: boolean, onresult: (d: any) => void,
   *   onerror: (d: any) => void, onreject: () => void }}
   */
  let { p, focus = false, onresult, onerror, onreject } = $props();
  const { t, lang } = useI18n();
  const at = $derived(new Date(p.consultation.startsAt));
  const firstName = $derived(p.client.name.split(/\s+/)[0] ?? p.client.name);
  /** @type {HTMLElement | undefined} */
  let box = $state();

  // the letter's confirm button: show the payment and put the focus on the button, nothing more
  $effect(() => {
    if (!focus || !box) return;
    box.scrollIntoView({ block: 'center' });
    box.querySelector('button[type="submit"]')?.focus();
  });
</script>

<aside aria-labelledby="check-title" bind:this={box}>
  <h2 id="check-title">{t('payments.check.title')}</h2>
  <div class="code">
    <CopyField tone="highlight" label={t('payments.check.code')} value={p.code} display={formatPaymentCode(p.code)} />
  </div>

  <dl class="info">
    <InfoRow label={t('payments.check.client')} value="{p.client.name} · {formatPhone(p.client.whatsapp)}" />
    <InfoRow label={t('payments.check.consultation')} value="{formatDate(at, lang())}, {formatTime(at, lang())}{p.consultation.topic ? ` · ${p.consultation.topic}` : ''}" />
    <InfoRow label={t('payments.check.minutes')} value={t('payments.check.minutesValue', { minutes: p.consultation.minutes, price: formatMoney(p.consultation.pricePerMinute) })} numeric />
    <InfoRow label={t('payments.check.due')} value={formatMoney(p.amount)} numeric strong />
    {#if p.transferAmount}
      <InfoRow label={t('payments.check.stated')} value={t('payments.check.statedValue', { amount: formatMoney(p.transferAmount), date: formatNumericDate(p.transferDate) })} numeric />
    {/if}
    {#if p.comment}<InfoRow label={t('payments.check.comment')} value={p.comment} />{/if}
  </dl>

  {#if p.hasReceipt}<ReceiptFile id={p.id} fileName={p.fileName} sizeBytes={p.sizeBytes} />{/if}

  <div class="find">
    <span class="strong">{t('payments.find.title')}</span>
    <ol>
      <li>{t('payments.find.amount')} <strong>{formatMoney(p.amount)}</strong>;</li>
      <li>{t('payments.find.code')} <strong>{formatPaymentCode(p.code)}</strong>;</li>
      <li>{t('payments.find.date')} <strong>{formatNumericDate(siteDay(at))}</strong>.</li>
    </ol>
  </div>

  <div class="actions">
    <ActionForm action="confirm" id={p.id} {onresult} {onerror}>
      {#snippet children(busy)}
        <Button variant="primary" size="l" full type="submit" icon="check" disabled={busy}>{t('payments.confirm')}</Button>
      {/snippet}
    </ActionForm>
    <Button variant="secondary" full onclick={onreject}>{t('payments.reject')}</Button>
    <p class="note">{t('payments.confirm.note', { name: firstName })}</p>
  </div>
</aside>

<style>
  aside {
    flex: 2 1 420px; min-width: 0; box-sizing: border-box; padding: 22px; border-radius: var(--radius-xl); background: var(--surface);
    border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-4);
  }
  h2 { margin: 0; font-size: var(--fs-h3-l); }
  .info { margin: 0; }
  .find { display: flex; flex-direction: column; gap: 6px; font-size: var(--fs-note); }
  .strong { font-weight: 600; }
  ol { margin: 0; padding-left: 22px; display: flex; flex-direction: column; gap: 2px; }
  .actions { display: flex; flex-direction: column; gap: 10px; }
  .note { margin: 0; font-size: var(--fs-small); color: var(--muted); }
</style>
