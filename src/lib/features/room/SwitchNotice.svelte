<script>
  // What the client sees when the lawyer switches the connection (RoomSwitched, RoomSwitchedWhatsApp):
  // a message at the top for audio / backup / back to video, a window for WhatsApp. The page tells this
  // component the channel; it notices a change by itself.
  import site from '#config/site.js';
  import { externalLinks } from '#config/security.js';
  import Button from '#lib/components/ui/Button.svelte';
  import Modal from '#lib/components/ui/Modal.svelte';
  import Toast from '#lib/components/ui/Toast.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatPhone } from '#lib/logic/format.js';
  import { elapsedMs, formatClock } from '#lib/logic/room-clock.js';

  const TOAST_MS = 8000;
  /** @type {{ room: any, now: number }} */
  let { room, now } = $props();
  const { t } = useI18n();
  let shown = $state(/** @type {string | null} */ (null));
  let whatsapp = $state(false);
  // svelte-ignore state_referenced_locally
  let seen = room.channel;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;

  $effect(() => {
    const c = room.channel;
    if (!c || c === seen) return;
    seen = c;
    clearTimeout(timer);
    if (c === 'whatsapp') {
      whatsapp = true;
      shown = null;
    } else {
      whatsapp = false;
      shown = c;
      timer = setTimeout(() => (shown = null), TOAST_MS);
    }
  });

  const lawyerWa = site.whatsapp ? `${externalLinks.whatsapp}${String(site.whatsapp).replace(/\D/g, '')}` : '';
</script>

<div class="toast-place">
  {#if shown}
    <Toast title={t(`room.switched.${shown}.title`)} text={t(`room.switched.${shown}.text`)} icon={shown === 'audio' ? 'mic' : 'video'} />
  {/if}
</div>

<Modal bind:open={whatsapp} title={t('room.whatsapp.title')} width={520}>
  <p>{t('room.whatsapp.text', { name: room.lawyerName, phone: formatPhone(room.clientWhatsapp) })}</p>
  <p>{t('room.whatsapp.timer', { elapsed: formatClock(elapsedMs(room.startedAt, null, 0, now)), total: formatClock(room.durationMinutes * 60000) })}</p>
  <p class="muted">{t('room.whatsapp.keep')}</p>
  {#snippet actions()}
    <div class="buttons">
      <Button variant="primary" full onclick={() => (whatsapp = false)}>{t('room.whatsapp.ok')}</Button>
      {#if lawyerWa}<Button variant="secondary" full icon="message" href={lawyerWa} target="_blank" rel="noopener noreferrer">{t('room.whatsapp.write')}</Button>{/if}
    </div>
  {/snippet}
</Modal>

<style>
  .toast-place { position: fixed; top: var(--space-4); left: 0; right: 0; z-index: 20; display: flex; justify-content: center; pointer-events: none; }
  p { margin: 0; font-size: var(--fs-body); }
  .muted { color: var(--muted); font-size: var(--fs-note); }
  .buttons { width: 100%; display: flex; flex-direction: column; gap: 10px; }
</style>
