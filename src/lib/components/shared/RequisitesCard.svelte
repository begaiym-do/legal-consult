<script>
  // Where to pay: recipient, bank and account, transfer by phone, and the payment code (spec 3.4).
  // The page passes the snapshot from the database; nothing here is hard-coded.
  import CopyField from '../ui/CopyField.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatPaymentCode } from '#lib/logic/format.js';

  /**
   * @type {{ details: { recipient: string, bank?: string, account?: string, phone?: string, phoneBank?: string, purpose?: string },
   *   paymentCode?: string, title?: boolean }}
   */
  let { details, paymentCode, title = true } = $props();
  const { t } = useI18n();
</script>

<section class="req" aria-label={t('requisites.title')}>
  {#if title}<h2>{t('requisites.title')}</h2>{/if}
  <CopyField label={t('requisites.recipient')} value={details.recipient} copyable={false} />
  {#if details.account}
    <CopyField label={t('requisites.bankAccount')} value={details.account.replace(/\s/g, '')} display="{details.bank} · {details.account}" />
  {/if}
  {#if details.phone}
    <CopyField label={t('requisites.phone')} value={details.phone} display={details.phoneBank ? `${details.phoneBank} · ${details.phone}` : details.phone} />
  {/if}
  {#if details.purpose}
    <CopyField label={t('requisites.purpose.title')} value={details.purpose} />
  {/if}
  {#if paymentCode}
    <CopyField
      tone="highlight" label={t('requisites.code')} value={paymentCode}
      display={formatPaymentCode(paymentCode)} hint={t('requisites.codeHint')}
    />
  {/if}
</section>

<style>
  .req { display: flex; flex-direction: column; gap: var(--space-3); }
  h2 { margin: 0; font-size: var(--fs-h3-l); }
</style>
