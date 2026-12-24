<script>
  // The other person's picture and your own (Main, Phone). Until a video service is connected the tiles
  // show initials; stage 6b puts the real video into them.
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { initials } from '#lib/logic/format.js';

  /** @type {{ name: string, short?: string, strip?: boolean }} */
  let { name, short = name, strip = false } = $props();
  const { t } = useI18n();
</script>

<div class="tiles" class:strip>
  <div class="other">
    <span class="initials">{initials(name)}</span>
    <span class="tag">{strip ? short : name}</span>
    {#if strip}
      <div class="self inset"><span class="tag small">{t('room.you')}</span></div>
    {/if}
  </div>
  {#if !strip}
    <div class="self"><Icon name="user" size={40} /><span class="tag small">{t('room.you')}</span></div>
  {/if}
</div>

<style>
  .tiles { display: flex; flex-direction: column; gap: var(--space-3); }
  .other { position: relative; height: 300px; border-radius: var(--radius-l); background: var(--video); overflow: hidden; display: flex; align-items: center; justify-content: center; }
  .initials { width: 96px; height: 96px; border-radius: 50%; background: var(--video-tile); color: var(--video-text); display: flex; align-items: center; justify-content: center; font-family: var(--font-serif); font-size: var(--fs-total); font-weight: 700; }
  .self { position: relative; width: 168px; height: 112px; border-radius: var(--radius-m); background: var(--video-self); color: var(--video-icon); display: flex; align-items: center; justify-content: center; }
  .tag { position: absolute; left: var(--space-3); bottom: var(--space-3); padding: 6px var(--space-3); border-radius: var(--radius-xs); background: var(--video-label); color: var(--video-text); font-size: var(--fs-small); font-weight: 500; }
  .tag.small { left: var(--space-2); bottom: var(--space-2); padding: 2px var(--space-2); font-size: var(--fs-xs); }
  .strip .other { height: 160px; }
  .strip .initials { width: 64px; height: 64px; font-size: var(--fs-h2-s); }
  .inset { position: absolute; right: var(--space-3); top: var(--space-3); bottom: var(--space-3); width: 72px; height: auto; border: 2px solid var(--video-icon); }
</style>
