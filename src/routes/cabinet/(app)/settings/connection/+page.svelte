<script>
  // Settings → Connection.
  import ConnectionForm from '#lib/features/connection/ConnectionForm.svelte';
  import TestCall from '#lib/features/connection/TestCall.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('settings.tab.connection')}</title></svelte:head>

<ConnectionForm settings={data.settings} connected={data.connected} {form}>
  {#snippet testcall(provider)}<TestCall {provider} />{/snippet}
</ConnectionForm>
