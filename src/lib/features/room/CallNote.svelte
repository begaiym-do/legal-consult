<script>
  // One line under the video: what the call is doing now. Nothing when all is well.
  import Button from '#lib/components/ui/Button.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ call: import('#lib/components/call/call.svelte.js').VideoCall, role: string, other: string }} */
  let { call, role, other } = $props();
  const { t } = useI18n();
  const key = $derived.by(() => {
    if (call.status === 'joining') return 'room.video.joining';
    if (call.status === 'none') return call.reason === 'notConnected' ? 'room.video.notConnected' : 'room.video.failed';
    if (call.status === 'whatsapp' && role === 'client') return 'room.video.whatsapp';
    if (call.status === 'daily' && !call.remote.present) return 'room.video.waitOther';
    if (call.status === 'daily' && call.audioOnly) return 'room.video.audioOnly';
    return '';
  });
</script>

{#if key}
  <div class="note" role="status">
    <p>{t(key, { name: other })}</p>
    {#if call.status === 'none' && call.reason === 'failed'}
      <Button variant="secondary" size="s" onclick={() => call.connect()}>{t('room.video.retry')}</Button>
    {/if}
  </div>
{/if}

<style>
  .note { padding: 10px var(--space-3); border-radius: var(--radius-m); background: var(--surface-2); display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
  p { margin: 0; flex: 1 1 180px; color: var(--muted); font-size: var(--fs-xs); line-height: 1.4; }
</style>
