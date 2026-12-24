<script>
  // The backup video service (Whereby) in a frame, with its own buttons (room, test call).
  /** @type {{ url: string, title: string, strip?: boolean }} */
  let { url, title, strip = false } = $props();
</script>

<iframe class:strip src={url} {title} allow="camera; microphone; display-capture; autoplay; fullscreen; speaker-selection"></iframe>

<style>
  iframe { width: 100%; height: 420px; border: 0; border-radius: var(--radius-l); background: var(--video); }
  .strip { height: 260px; }
</style>
