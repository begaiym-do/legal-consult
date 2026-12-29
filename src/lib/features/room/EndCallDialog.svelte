<script>
  // "End the consultation?" (RoomEndConfirm). "yes, end" posts ?/end; the database counts full minutes.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Modal from '#lib/components/ui/Modal.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { minutesLeft } from '#lib/logic/room-clock.js';
  import { roomAction } from './room-action.js';

  /** @type {{ open?: boolean, room: any, elapsed: number, onchanged: () => void }} */
  let { open = $bindable(false), room, elapsed, onchanged } = $props();
  const { t, tp } = useI18n();
  let busy = $state(false);
  let error = $state('');
  const text = $derived(room.docUrl ? t('room.end.textDoc', { topic: room.topic }) : t('room.end.text'));
</script>

<Modal bind:open title={t('room.end.title')} width={480}>
  <p class="text">{text}</p>
  <p class="left">{t('room.end.left', { left: tp('room.duration', minutesLeft(elapsed, room.durationMinutes)), total: room.durationMinutes })}</p>
  {#if error}<p class="error" role="alert">{t(error)}</p>{/if}
  {#snippet actions()}
    <div class="buttons">
      <Button variant="primary" full onclick={() => (open = false)}>{t('room.end.no')}</Button>
      <form method="POST" action="?/end" use:enhance={roomAction({ onchanged: () => { open = false; onchanged(); }, onerror: (k) => (error = k), onbusy: (b) => (busy = b) })}>
        <Button variant="quiet-danger" full type="submit" disabled={busy}>{t('room.end.yes')}</Button>
      </form>
    </div>
  {/snippet}
</Modal>

<style>
  .text { margin: 0; font-size: var(--fs-lead-s); color: var(--muted); }
  .left { margin: 0; font-size: var(--fs-note); color: var(--muted); }
  .error { margin: 0; color: var(--danger); font-size: var(--fs-note); }
  .buttons { width: 100%; display: flex; flex-direction: column; gap: 10px; }
</style>
