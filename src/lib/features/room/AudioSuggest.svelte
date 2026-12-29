<script>
  // "Video has been slow for 30 seconds" (RoomConnectionMenu, state suggest). Only the lawyer sees it;
  // "Switch to audio" switches like the Connection menu, "Wait" counts again.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { roomAction } from './room-action.js';

  /** @type {{ seconds: number, onchanged: () => void, onwait: () => void }} */
  let { seconds, onchanged, onwait } = $props();
  const { t, tp } = useI18n();
</script>

<section class="hint" role="alert" aria-labelledby="audio-suggest-title">
  <div class="top">
    <Icon name="wifi" size={22} />
    <div>
      <h2 id="audio-suggest-title">{tp('room.suggest.title', seconds, { seconds })}</h2>
      <p>{t('room.suggest.text')}</p>
    </div>
  </div>
  <form method="POST" action="?/switch" use:enhance={roomAction({ onchanged, reset: false })}>
    <input type="hidden" name="to" value="audio" />
    <input type="hidden" name="reason" value="suggest" />
    <span><Button variant="strong" type="submit" full>{t('room.suggest.audio')}</Button></span>
    <span><Button variant="secondary" full onclick={onwait}>{t('room.suggest.wait')}</Button></span>
  </form>
</section>

<style>
  .hint { padding: 18px; border-radius: var(--radius-l); background: var(--warn-bg); border: 1.5px solid var(--warn-line); display: flex; flex-direction: column; gap: var(--space-3); }
  .top { display: flex; gap: 10px; align-items: flex-start; color: var(--warn-text); }
  h2 { margin: 0; font-size: var(--fs-lead-s); font-weight: 700; color: var(--text); }
  p { margin: 2px 0 0; font-size: var(--fs-note); color: var(--warn-text); }
  form { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  form span { flex: 1 1 150px; }
</style>
