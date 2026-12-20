<script>
  // Fresh code from Google Authenticator before an important action (saving requisites, confirming payments) — spec 3.6, 3.7.
  // The dialog only collects the code; the server checks it (server/auth/step-up.js, stage 3).
  import Modal from '../ui/Modal.svelte';
  import CodeInput from '../ui/CodeInput.svelte';
  import Button from '../ui/Button.svelte';
  import Notice from '../ui/Notice.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ open?: boolean, action: string, error?: string, busy?: boolean, onsubmit: (code: string) => void, onclose?: () => void }} */
  let { open = $bindable(false), action, error, busy = false, onsubmit, onclose } = $props();

  const { t } = useI18n();
  let code = $state('');
</script>

<Modal bind:open title={t('stepUp.title')} subtitle={action} width={520} {onclose}>
  <p class="text">{t('stepUp.text')}</p>
  {#if error}<Notice tone="danger">{error}</Notice>{/if}
  <CodeInput bind:value={code} length={6} label={t('stepUp.label')} invalid={!!error} oncomplete={(c) => onsubmit(c)} />
  {#snippet actions()}
    <Button variant="primary" size="l" full disabled={code.length !== 6 || busy} onclick={() => onsubmit(code)}>{t('stepUp.confirm')}</Button>
    <Button variant="secondary" size="m" full onclick={() => { open = false; onclose?.(); }}>{t('ui.cancel')}</Button>
  {/snippet}
</Modal>

<style>
  .text { margin: 0; color: var(--muted); }
</style>
