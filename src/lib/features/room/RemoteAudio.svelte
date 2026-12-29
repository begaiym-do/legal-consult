<script>
  // The other person's voice. If the browser does not let sound start by itself, a button turns it on.
  import Button from '#lib/components/ui/Button.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ track: MediaStreamTrack }} */
  let { track } = $props();
  const { t } = useI18n();
  /** @type {HTMLAudioElement | undefined} */
  let el = $state();
  let blocked = $state(false);

  function play() {
    el?.play().then(() => (blocked = false), () => (blocked = true));
  }

  $effect(() => {
    if (!el) return;
    el.srcObject = new MediaStream([track]);
    play();
  });
</script>

<audio bind:this={el} autoplay></audio>
{#if blocked}
  <div class="unmute"><Button variant="primary" icon="mic" onclick={play}>{t('room.video.unmute')}</Button></div>
{/if}

<style>
  .unmute { position: fixed; left: 50%; bottom: 96px; transform: translateX(-50%); z-index: 15; }
</style>
