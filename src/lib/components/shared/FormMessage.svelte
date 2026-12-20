<script>
  // Error or warning above a form, by the code the server answered (messages.js).
  import Notice from '#lib/components/ui/Notice.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { authMessage } from './form-messages.js';

  /** @type {{ code?: string | null, params?: Record<string, any>, context?: 'login' | 'code' | 'room' | 'lawyer' }} */
  let { code, params = {}, context = 'login' } = $props();
  const i18n = useI18n();
  const message = $derived(authMessage(code ?? '', params, i18n, context));
</script>

{#if message}
  <Notice tone={message.tone} title={message.title}>{message.text}</Notice>
{/if}
