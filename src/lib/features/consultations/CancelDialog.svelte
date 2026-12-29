<script>
  // "Cancel" (sketch approved 2026-12-28): a reason the client sees, the message preview, and a red button.
  // The server cancels, frees the time and returns the same message ready for WhatsApp.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Modal from '#lib/components/ui/Modal.svelte';
  import TextArea from '#lib/components/ui/TextArea.svelte';
  import { CANCEL_REASON_MAX, cancelText } from '#lib/logic/cancel-message.js';
  import { formatDate, formatTime } from '#lib/logic/format.js';
  import { translate } from '#lib/i18n/translate.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ open?: boolean, item: { id: string, startsAt: string, client: { name: string } }, origin: string }} */
  let { open = $bindable(false), item, origin } = $props();
  const { t, lang } = useI18n();
  let reason = $state('');
  let busy = $state(false);
  const at = $derived(new Date(item.startsAt));
  const preview = $derived(cancelText(translate, { startsAt: item.startsAt, reason, origin, lang: lang() }));
  const formId = $props.id();

  const submit = () => {
    busy = true;
    return async ({ update }) => {
      await update({ reset: false });
      busy = false;
      open = false;
    };
  };
</script>

<Modal bind:open title={t('consultations.cancel.title')}
  subtitle={t('consultations.cancel.text', { name: item.client.name, date: formatDate(at, lang()), time: formatTime(at, lang()) })}>
  <form id={formId} method="POST" action="?/cancel" use:enhance={submit}>
    <input type="hidden" name="id" value={item.id} />
    <TextArea label={t('consultations.cancel.reason')} name="reason" bind:value={reason} rows={3} maxlength={CANCEL_REASON_MAX} counter />
  </form>
  <div class="message">
    <span class="label">{t('consultations.messageLabel')}</span>
    <p class="text">{preview}</p>
  </div>
  {#snippet actions()}
    <Button variant="danger" size="l" full type="submit" form={formId} icon="message" disabled={busy}>{t('consultations.cancel.confirm')}</Button>
    <Button variant="secondary" full onclick={() => (open = false)}>{t('consultations.cancel.keep')}</Button>
  {/snippet}
</Modal>

<style>
  form { display: block; }
  .message { display: flex; flex-direction: column; gap: var(--space-2); }
  .label { font-weight: 600; font-size: var(--fs-note); }
  .text { margin: 0; padding: var(--space-3) var(--space-4); border-radius: var(--radius-card-s); background: var(--surface-2); white-space: pre-line; font-size: var(--fs-note); overflow-wrap: anywhere; }
</style>
