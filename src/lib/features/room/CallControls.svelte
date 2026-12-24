<script>
  // Microphone, camera, screen and "End" (Main: a grid under the video; Phone: a bar at the bottom).
  // Without a connected video service the three buttons are off; "End" always works.
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ bar?: boolean, ready?: boolean, mic?: boolean, camera?: boolean, onend: () => void,
   *   ontoggle?: (what: 'mic' | 'camera' | 'screen') => void, connection?: import('svelte').Snippet }}
   */
  let { bar = false, ready = false, mic = true, camera = true, onend, ontoggle, connection } = $props();
  const { t } = useI18n();
  const buttons = $derived([
    { id: /** @type {const} */ ('mic'), icon: 'mic', pressed: mic },
    { id: /** @type {const} */ ('camera'), icon: 'video', pressed: camera },
    { id: /** @type {const} */ ('screen'), icon: 'screen', pressed: undefined }
  ]);
</script>

<div class="controls" class:bar>
  <div class="grid">
    {#each buttons as b (b.id)}
      <button type="button" class="ctl" aria-pressed={b.pressed} disabled={!ready} onclick={() => ontoggle?.(b.id)}>
        <Icon name={b.icon} size={22} />{t(`room.control.${b.id}`)}
      </button>
    {/each}
    {#if bar}
      <button type="button" class="ctl end" onclick={onend}><Icon name="hangup" size={22} />{t('room.control.end')}</button>
    {/if}
  </div>
  {#if !bar}
    {@render connection?.()}
    <button type="button" class="end wide" onclick={onend}><Icon name="hangup" size={22} />{t('room.control.end')}</button>
  {/if}
</div>

<style>
  .controls { display: flex; flex-direction: column; gap: var(--space-3); }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .ctl { min-height: 72px; border: 1px solid var(--line); border-radius: var(--radius-m); background: var(--surface); color: var(--text); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; font-size: var(--fs-small); font-weight: 500; cursor: pointer; }
  .ctl:disabled { color: var(--muted); cursor: not-allowed; }
  .ctl[aria-pressed='false'] { background: var(--surface-2); }
  .end { border: 0; background: var(--danger); color: var(--on-danger); font-weight: 600; cursor: pointer; }
  .wide { min-height: var(--control-l); border-radius: var(--radius-m); display: flex; align-items: center; justify-content: center; gap: 10px; font-size: var(--fs-body); }
  .bar .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-2); }
  .bar .ctl { min-height: 60px; font-size: var(--fs-xs); }
</style>
