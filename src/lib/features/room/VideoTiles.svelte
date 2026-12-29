<script>
  // The other person's picture and your own (Main, Phone). Without a picture (no camera, only sound,
  // no video service) a tile shows initials. A shared screen takes the big tile.
  import Icon from '#lib/components/ui/Icon.svelte';
  import MediaVideo from '#lib/components/call/MediaVideo.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { initials } from '#lib/logic/format.js';

  /**
   * @type {{ name: string, short?: string, strip?: boolean, otherVideo?: MediaStreamTrack | null,
   *   otherScreen?: MediaStreamTrack | null, selfVideo?: MediaStreamTrack | null }}
   */
  let { name, short = name, strip = false, otherVideo = null, otherScreen = null, selfVideo = null } = $props();
  const big = $derived(otherScreen ?? otherVideo);
  const { t } = useI18n();
</script>

<div class="tiles" class:strip>
  <div class="other">
    {#if big}<MediaVideo track={big} fit={otherScreen ? 'contain' : 'cover'} />{:else}<span class="initials">{initials(name)}</span>{/if}
    <span class="tag">{strip ? short : name}</span>
    {#if strip}
      <div class="self inset">{#if selfVideo}<MediaVideo track={selfVideo} mirror />{/if}<span class="tag small">{t('room.you')}</span></div>
    {/if}
  </div>
  {#if !strip}
    <div class="self">
      {#if selfVideo}<MediaVideo track={selfVideo} mirror />{:else}<Icon name="user" size={40} />{/if}
      <span class="tag small">{t('room.you')}</span>
    </div>
  {/if}
</div>

<style>
  .tiles { display: flex; flex-direction: column; gap: var(--space-3); }
  .other { position: relative; height: 300px; border-radius: var(--radius-l); background: var(--video); overflow: hidden; display: flex; align-items: center; justify-content: center; }
  .initials { width: 96px; height: 96px; border-radius: 50%; background: var(--video-tile); color: var(--video-text); display: flex; align-items: center; justify-content: center; font-family: var(--font-serif); font-size: var(--fs-total); font-weight: 700; }
  .self { position: relative; overflow: hidden; width: 168px; height: 112px; border-radius: var(--radius-m); background: var(--video-self); color: var(--video-icon); display: flex; align-items: center; justify-content: center; }
  .tag { position: absolute; z-index: 1; left: var(--space-3); bottom: var(--space-3); padding: 6px var(--space-3); border-radius: var(--radius-xs); background: var(--video-label); color: var(--video-text); font-size: var(--fs-small); font-weight: 500; }
  .tag.small { left: var(--space-2); bottom: var(--space-2); padding: 2px var(--space-2); font-size: var(--fs-xs); }
  .strip .other { height: 160px; }
  .strip .initials { width: 64px; height: 64px; font-size: var(--fs-h2-s); }
  .inset { position: absolute; right: var(--space-3); top: var(--space-3); bottom: var(--space-3); width: 72px; height: auto; border: 2px solid var(--video-icon); }
</style>
