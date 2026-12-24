<script>
  // Lawyer's room: the room palette (light / dark by the system) instead of the cabinet's, no cabinet menu.
  let { children } = $props();
</script>

<div class="room shell">{@render children()}</div>

<style>
  .shell { min-height: 100vh; display: flex; flex-direction: column; background: var(--bg); }
</style>
