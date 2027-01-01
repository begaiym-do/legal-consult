<script>
  // After confirm, mark paid or not found: the ready WhatsApp message.
  // The site sends nothing itself (spec 3.5): the lawyer opens WhatsApp and presses Send.
  import Modal from '#lib/components/ui/Modal.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ open?: boolean, done: 'paid' | 'rejected', client: string, message: { url: string, text: string } }} */
  let { open = $bindable(false), done, client, message } = $props();
  const { t } = useI18n();
  const first = $derived(client.split(/\s+/)[0] ?? client);
</script>

<Modal bind:open title={t(done === 'paid' ? 'payments.paid.title' : 'payments.notFound.title')} subtitle={client} center>
  <p class="lead">{t(done === 'paid' ? 'payments.paid.lead' : 'payments.notFound.lead', { name: first })}</p>
  <div class="message">
    <span class="label">{t('payments.messageLabel')}</span>
    <p class="text">{message.text}</p>
  </div>
  {#snippet actions()}
    <Button variant="primary" size="l" full href={message.url} icon="message" target="_blank" rel="noopener noreferrer">{t('payments.reminder.send')}</Button>
    <Button variant="secondary" full onclick={() => (open = false)}>{t('payments.close')}</Button>
  {/snippet}
</Modal>

<style>
  .lead { margin: 0; text-align: center; color: var(--muted); }
  .message { display: flex; flex-direction: column; gap: var(--space-2); }
  .label { font-size: var(--fs-small); font-weight: 600; }
  .text {
    margin: 0; padding: 14px var(--space-4); border-radius: var(--radius-m); background: var(--ok-bg); border: 1px solid var(--ok-line);
    white-space: pre-line; overflow-wrap: anywhere;
  }
</style>
