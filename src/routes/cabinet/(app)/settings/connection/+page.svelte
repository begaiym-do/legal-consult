<script>
  // Settings → Connection. Below the connection form: the transcription setting (off by default).
  import ConnectionForm from '#lib/features/connection/ConnectionForm.svelte';
  import TestCall from '#lib/features/connection/TestCall.svelte';
  import TranscriptSetting from '#lib/features/transcript/TranscriptSetting.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('settings.tab.connection')}</title></svelte:head>

<div class="stack">
  <ConnectionForm settings={data.settings} connected={data.connected} {form}>
    {#snippet testcall(provider)}<TestCall {provider} />{/snippet}
  </ConnectionForm>
  <TranscriptSetting value={data.transcriptionStart} {form} />
</div>

<style>
  .stack { display: flex; flex-direction: column; gap: 20px; }
</style>
