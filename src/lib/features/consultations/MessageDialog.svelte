<script>
  // Ready WhatsApp message for the client (CabinetCreated). variant: 'created' (new consultation),
  // 'newCode' (the list's "send in WhatsApp": a new code, the old one stops), 'account' (login / signup links),
  // 'moved' (new time and code, same link) or 'cancelled' (the reason and where to book again).
  import business from '#config/business.js';
  import Modal from '#lib/components/ui/Modal.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import CodeInput from '#lib/components/ui/CodeInput.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ open?: boolean, variant: 'created' | 'newCode' | 'account' | 'moved' | 'cancelled', subtitle: string,
   *   message: { url: string, text: string, roomUrl?: string, code?: string }, onclose?: () => void }}
   */
  let { open = $bindable(false), variant, subtitle, message, onclose } = $props();
  const { t } = useI18n();
  let copied = $state(false);
  const titles = {
    created: 'consultations.created.title', newCode: 'consultations.newCode.title', account: 'consultations.account.title',
    moved: 'consultations.moved.title', cancelled: 'consultations.cancelled.title'
  };

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.text);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      copied = false;
    }
  }
  const close = () => { open = false; onclose?.(); };
</script>

<Modal bind:open title={t(titles[variant])} {subtitle} center {onclose}>
  {#if variant === 'newCode' || variant === 'moved'}<p class="note">{t('consultations.newCode.note')}</p>{/if}
  {#if variant === 'cancelled'}<p class="note">{t('consultations.cancelled.note')}</p>{/if}
  {#if variant === 'account'}<p class="note">{t('consultations.account.note')}</p>{/if}
  {#if message.roomUrl && message.code}
    <div class="boxes">
      <div class="box">
        <span class="label">{t('consultations.roomLink')}</span>
        <span class="link">{message.roomUrl}</span>
      </div>
      <div class="box code">
        <span class="label" aria-hidden="true">{t('lawyer.verify.label')}</span>
        <CodeInput length={business.roomCodeDigits} value={message.code} readonly size="s" label={t('lawyer.verify.label')} />
      </div>
    </div>
  {/if}
  <div class="message">
    <span class="label strong">{t('consultations.messageLabel')}</span>
    <p class="text">{message.text}</p>
  </div>
  {#snippet actions()}
    <Button variant="primary" size="l" full href={message.url} icon="message" target="_blank" rel="noopener noreferrer">{t('consultations.sendWhatsapp')}</Button>
    <div class="pair">
      <Button variant="secondary" full icon={copied ? 'check' : 'copy'} onclick={copy}>
        <span aria-live="polite">{copied ? t('ui.copied') : t('ui.copy')}</span>
      </Button>
      <Button variant="secondary" full onclick={close}>{t('consultations.close')}</Button>
    </div>
  {/snippet}
</Modal>

<style>
  .note { margin: 0; color: var(--muted); text-align: center; }
  .boxes { display: grid; grid-template-columns: 1fr auto; gap: var(--space-3); }
  .box { padding: var(--space-4); border-radius: var(--radius-m); background: var(--surface-2); display: flex; flex-direction: column; gap: var(--space-2); min-width: 0; }
  .label { font-size: var(--fs-small); color: var(--muted); }
  .label.strong { color: var(--text); font-weight: 600; }
  .link { font-weight: 700; word-break: break-all; }
  .message { display: flex; flex-direction: column; gap: var(--space-2); }
  .text {
    margin: 0; padding: 14px var(--space-4); border-radius: var(--radius-m); background: var(--ok-bg);
    border: 1px solid var(--ok-line); white-space: pre-line; word-break: break-word;
  }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  @media (max-width: 480px) { .boxes { grid-template-columns: 1fr; } }
</style>
