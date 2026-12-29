<script>
  // Test call (Settings → Connection): a short call only for the lawyer, through the
  // main service chosen above. Shows the own camera and how the network is; nothing is saved.
  import CallFrame from '#lib/components/call/CallFrame.svelte';
  import MediaProblem from '#lib/components/call/MediaProblem.svelte';
  import MediaVideo from '#lib/components/call/MediaVideo.svelte';
  import { VideoCall } from '#lib/components/call/call.svelte.js';
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import Modal from '#lib/components/ui/Modal.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ provider: string, audioOnly?: boolean }} */
  let { provider, audioOnly = false } = $props();
  const { t } = useI18n();
  let open = $state(false);
  /** @type {VideoCall | null} */
  let call = $state(null);

  function begin() {
    call = new VideoCall(`/cabinet/settings/connection/test?provider=${provider}${audioOnly ? '&audio=1' : ''}`);
    open = true;
    call.connect();
  }

  // Closing the window (button, cross or Esc) ends the call.
  $effect(() => {
    if (!open && call) {
      call.stop();
      call = null;
    }
  });

  const netKey = $derived(call?.net ? `connection.test.net.${call.net === 'unknown' ? 'unknown' : call.net}` : 'connection.test.net.unknown');
</script>

<Button variant="outline" icon="video" onclick={begin}>{t('connection.test.open')}</Button>

<Modal bind:open title={t('connection.test.title')} width={560}>
  <p class="text">{t('connection.test.text')}</p>
  {#if call?.status === 'frame' && call.frameUrl}
    <CallFrame url={call.frameUrl} title={t('connection.test.title')} />
  {:else if call?.status === 'none'}
    <Notice tone="warn">{t(call.reason === 'notConnected' ? 'connection.test.notConnected' : 'connection.test.failed')}</Notice>
    {#if call.detail}<p class="code">{t('connection.test.detail', { code: call.detail })}</p>{/if}
  {:else}
    <div class="tile">
      {#if call?.selfVideo}<MediaVideo track={call.selfVideo} mirror />{:else}<Icon name="user" size={48} />{/if}
    </div>
    <p class="net" role="status">
      <Icon name="wifi" size={20} />{call?.status === 'daily' ? t(netKey) : t('connection.test.joining')}
    </p>
    <MediaProblem kind={call?.media ?? ''} />
    {#if call?.media && call.detail}<p class="code">{t('connection.test.detail', { code: call.detail })}</p>{/if}
  {/if}
  {#snippet actions()}
    <Button variant="strong" full onclick={() => (open = false)}>{t('connection.test.end')}</Button>
  {/snippet}
</Modal>

<style>
  .text { margin: 0; color: var(--muted); font-size: var(--fs-note); }
  .code { margin: 0; color: var(--muted); font-size: var(--fs-note); overflow-wrap: anywhere; }
  .tile { position: relative; height: 300px; border-radius: var(--radius-l); overflow: hidden; background: var(--video); color: var(--video-icon); display: flex; align-items: center; justify-content: center; }
  .net { margin: 0; display: flex; align-items: center; gap: var(--space-2); font-weight: 600; }
</style>
