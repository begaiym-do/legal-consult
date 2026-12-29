<script>
  // Why our own camera or microphone is missing in a call (Daily's camera-error), and what to do.
  // Shown in the test call and in the room; nothing when the camera and microphone work.
  import Notice from '#lib/components/ui/Notice.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ kind: '' | 'blocked' | 'busy' | 'missing' | 'other' }} */
  let { kind } = $props();
  const { t } = useI18n();
</script>

{#if kind}
  <Notice tone="warn" title={t(`call.media.${kind}.title`)}>{t(`call.media.${kind}.text`)}</Notice>
{/if}
