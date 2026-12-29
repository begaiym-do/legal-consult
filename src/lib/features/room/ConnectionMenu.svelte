<script>
  // "Connection" in the lawyer's room (RoomConnectionMenu): only audio / backup video / continue in WhatsApp.
  // The choice is posted to ?/switch; the database logs it and the client's page shows a message.
  import { enhance } from '$app/forms';
  import Icon from '#lib/components/ui/Icon.svelte';
  import Menu from '#lib/components/ui/Menu.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { channelLabel } from './channel-label.js';
  import { roomAction } from './room-action.js';

  /**
   * @type {{ room: any, connection: { main: string | null, backup: string | null, backupChannel?: string,
   *   offerWhatsapp?: boolean }, onchanged: () => void }}
   */
  let { room, connection, onchanged } = $props();
  const { t } = useI18n();
  let open = $state(false);
  let to = $state('');
  /** @type {HTMLFormElement | undefined} */
  let form = $state();
  const current = $derived(room.channel ?? 'video');
  const name = (p) => (p ? t(`consultations.providerName.${p}`) : '');

  // The backup way from Settings → Connection comes first; WhatsApp only if the settings offer it.
  const items = $derived.by(() => {
    const all = [
      { id: 'video', icon: 'video', title: t('room.connection.video.title', { provider: name(connection.main) }), hint: t('room.connection.video.hint') },
      { id: 'audio', icon: 'mic', title: t('room.channel.audio'), hint: t('room.connection.audio.hint') },
      connection.backup && connection.backup !== connection.main &&
        { id: 'video_backup', icon: 'swap', title: t('room.channel.video_backup', { provider: name(connection.backup) }), hint: t('room.connection.backup.hint') },
      (connection.offerWhatsapp !== false || connection.backupChannel === 'whatsapp') &&
        { id: 'whatsapp', icon: 'message', title: t('room.connection.whatsapp.title'), hint: t('room.connection.whatsapp.hint') }
    ].filter((i) => i && i.id !== current);
    const first = all.filter((i) => i.id === connection.backupChannel);
    return [...first, ...all.filter((i) => i.id !== connection.backupChannel)];
  });

  async function choose(id) {
    to = id;
    await Promise.resolve();
    form?.requestSubmit();
  }
</script>

<div class="wrap">
  {#if open}
    <div class="pop">
      <Menu bind:open label={t('room.connection.button')} heading={t('room.connection.now')} current={channelLabel(current, connection, t)} {items} onselect={choose} />
      <p class="note">{t('room.connection.note')}</p>
    </div>
  {/if}
  <button type="button" class="toggle" aria-haspopup="menu" aria-expanded={open} onclick={() => (open = !open)}>
    <Icon name="wifi" size={22} />
    <span class="text"><span>{t('room.connection.button')}</span><span class="sub">{channelLabel(current, connection, t)}</span></span>
    <Icon name={open ? 'down' : 'next'} size={18} />
  </button>
  <form bind:this={form} method="POST" action="?/switch" use:enhance={roomAction({ onchanged, reset: false })}>
    <input type="hidden" name="to" value={to} />
  </form>
</div>

<style>
  .wrap { position: relative; }
  .pop { position: absolute; left: 0; bottom: calc(100% + var(--space-2)); z-index: 5; display: flex; flex-direction: column; gap: var(--space-1); }
  .note { margin: 0; max-width: 400px; padding: var(--space-2) var(--space-3); border-radius: var(--radius-m); background: var(--surface); border: 1px solid var(--line); font-size: var(--fs-xs); color: var(--muted); }
  .toggle { width: 100%; min-height: var(--control-l); border: 1.5px solid var(--primary); border-radius: var(--radius-m); background: var(--surface); color: var(--text); display: flex; align-items: center; gap: 10px; padding: 0 14px; font-size: var(--fs-note); font-weight: 600; cursor: pointer; }
  .text { flex: 1 1 auto; display: flex; flex-direction: column; align-items: flex-start; line-height: 1.25; text-align: left; }
  .sub { font-size: var(--fs-xs); font-weight: 500; color: var(--muted); }
</style>
