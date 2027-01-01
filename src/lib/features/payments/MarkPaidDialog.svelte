<script>
  // Money came without a receipt, mark as paid: one more question before the booking opens for the client.
  import Modal from '#lib/components/ui/Modal.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatMoney, formatPaymentCode } from '#lib/logic/format.js';
  import ActionForm from './ActionForm.svelte';

  /** @type {{ open?: boolean, p: import('#lib/server/db/payments.js').LawyerPayment, onresult: (d: any) => void }} */
  let { open = $bindable(false), p, onresult } = $props();
  const { t } = useI18n();
  let error = $state('');
</script>

<Modal bind:open title={t('payments.markDialog.title')} subtitle={t('payments.rejectDialog.subtitle', { client: p.client.name, code: formatPaymentCode(p.code), amount: formatMoney(p.amount) })}>
  <p class="text">{t('payments.markDialog.text', { name: p.client.name.split(/\s+/)[0] })}</p>
  {#if error}<FormMessage code={error} context="lawyer" />{/if}
  <ActionForm action="markPaid" id={p.id} onresult={(d) => { open = false; onresult(d); }} onerror={(d) => (error = d?.error ?? 'UNAVAILABLE')}>
    {#snippet children(busy)}
      <div class="pair">
        <Button variant="primary" size="l" full type="submit" icon="check" disabled={busy}>{t('payments.markDialog.submit')}</Button>
        <Button variant="secondary" size="l" onclick={() => (open = false)}>{t('payments.cancel')}</Button>
      </div>
    {/snippet}
  </ActionForm>
</Modal>

<style>
  .text { margin: 0; }
  .pair { display: grid; grid-template-columns: 1fr auto; gap: 10px; }
</style>
