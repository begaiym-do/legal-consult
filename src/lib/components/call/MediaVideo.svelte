<script>
  // One picture from the call. Your own camera is mirrored, like in a mirror.
  /** @type {{ track: MediaStreamTrack, mirror?: boolean, fit?: 'cover' | 'contain' }} */
  let { track, mirror = false, fit = 'cover' } = $props();
  /** @type {HTMLVideoElement | undefined} */
  let el = $state();

  $effect(() => {
    if (!el) return;
    el.srcObject = new MediaStream([track]);
    el.play().catch(() => {});
  });
</script>

<video bind:this={el} class:mirror style:object-fit={fit} autoplay playsinline muted></video>

<style>
  video { position: absolute; inset: 0; width: 100%; height: 100%; background: var(--video); }
  .mirror { transform: scaleX(-1); }
</style>
