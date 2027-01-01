<script>
  // A consultation without payment (PaymentsUnpaid) or with a receipt marked not found: booking is closed,
  // a WhatsApp reminder and «paid without a receipt».
  import Button from '#lib/components/ui/Button.svelte';
  import Chip from '#lib/components/ui/Chip.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { daysWaiting } from '#lib/logic/payments.js';
  import PaymentLine from './PaymentLine.svelte';
  import { rowView } from './view.js';

  /**
   * @type {{ p: import('#lib/server/db/payments.js').LawyerPayment, now: Date, selected?: boolean,
   *   onremind: () => void, onmark: () => void }}
   */
  let { p, now, selected = false, onremind, onmark } = $props();
  const { t, tp, lang } = useI18n();
  const v = $derived(rowView(p, t, lang()));
  const days = $derived(daysWaiting(p.createdAt, now));
  const sub = $derived(p.status === 'rejected' && p.rejectReason ? t(`payments.reason.${p.rejectReason}`)
    : days === 0 ? t('payments.age.today') : tp('payments.age', days));
</script>

<article class:selected>
  <PaymentLine code={v.code} codeLabel={t('payments.code')} client={v.client} sub={v.consultation} due={v.due} dueSub={sub}>
    {#snippet chip()}
      <Chip tone="done">{#snippet icon()}<Icon name="lock" size={14} />{/snippet}{t('payments.locked')}</Chip>
    {/snippet}
  </PaymentLine>
  <div class="actions">
    <Button variant="secondary" icon="message" pressed={selected} onclick={onremind}>{t('payments.remind')}</Button>
    <Button variant="secondary" icon="check" onclick={onmark}>{t('payments.markPaid')}</Button>
  </div>
</article>

<style>
  article { padding: var(--space-4) 18px; border-radius: var(--radius-card-s); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 14px; }
  .selected { border-color: var(--primary); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); padding-left: 126px; }
  @media (max-width: 600px) { .actions { padding-left: 0; } .actions :global(.btn) { width: 100%; } }
</style>
