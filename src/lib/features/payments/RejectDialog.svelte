<script>
  import { untrack } from 'svelte';
  // Payment not found (PaymentsReject): what is wrong, the message to the client (ready text, can be changed),
  // then send. The server marks the payment, then the WhatsApp link comes back (SentDialog).
  import Modal from '#lib/components/ui/Modal.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import TextArea from '#lib/components/ui/TextArea.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatMoney, formatPaymentCode } from '#lib/logic/format.js';
  import ActionForm from './ActionForm.svelte';

  const REASONS = ['not_received', 'amount_mismatch', 'no_code', 'other'];

  /**
   * @type {{ open?: boolean, p: import('#lib/server/db/payments.js').LawyerPayment & { text: string }, max: number,
   *   onresult: (d: any) => void }}
   */
  let { open = $bindable(false), p, max, onresult } = $props();
  const { t } = useI18n();
  let reason = $state('not_received');
  // the page re-creates the dialog for each payment ({#key}), so the start text is read once
  let text = $state(untrack(() => p.text));
  let error = $state(/** @type {any} */ (null));
</script>

<Modal bind:open title={t('payments.reject')} subtitle={t('payments.rejectDialog.subtitle', { client: p.client.name, code: formatPaymentCode(p.code), amount: formatMoney(p.amount) })}>
  <ActionForm action="reject" id={p.id} onresult={(d) => { open = false; onresult(d); }} onerror={(d) => (error = d ?? { error: 'UNAVAILABLE' })}>
    {#snippet children(busy)}
      <fieldset>
        <legend>{t('payments.rejectDialog.question')}</legend>
        {#each REASONS as r (r)}
          <label class="reason" class:on={reason === r}>
            <input type="radio" name="reason" value={r} bind:group={reason} />
            {t(`payments.reason.${r}`)}
          </label>
        {/each}
      </fieldset>
      <TextArea label={t('payments.rejectDialog.message')} name="text" bind:value={text} rows={4} maxlength={max} />
      <p class="note">{t('payments.rejectDialog.note')}</p>
      {#if error?.field}<p class="error" role="alert">{t('payments.rejectDialog.error')}</p>{/if}
      {#if error?.error}<FormMessage code={error.error} context="lawyer" />{/if}
      <div class="pair">
        <Button variant="primary" size="l" full type="submit" disabled={busy || !text.trim()}>{t('payments.rejectDialog.submit')}</Button>
        <Button variant="secondary" size="l" onclick={() => (open = false)}>{t('payments.cancel')}</Button>
      </div>
    {/snippet}
  </ActionForm>
</Modal>

<style>
  fieldset { margin: 0; padding: 0; border: 0; display: flex; flex-direction: column; gap: var(--space-2); }
  legend { padding: 0; margin-bottom: var(--space-2); font-size: var(--fs-note); font-weight: 600; }
  .reason {
    min-height: var(--tap-min); padding: 0 14px; border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--field);
    display: flex; align-items: center; gap: var(--space-3); cursor: pointer;
  }
  .reason.on { border: 2px solid var(--primary); background: var(--bg); }
  input { width: 20px; height: 20px; margin: 0; accent-color: var(--primary); }
  .note { margin: 0; padding: var(--space-3) 14px; border-radius: var(--radius-m); background: var(--surface-2); font-size: var(--fs-small); }
  .error { margin: 0; color: var(--danger); font-weight: 600; }
  .pair { display: grid; grid-template-columns: 1fr auto; gap: 10px; }
</style>
