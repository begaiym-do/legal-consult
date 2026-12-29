<script>
  // Consultation room (client side): its own palette that follows the system light / dark setting
  // (themes.css, .room). Each stage puts its own header: the code and waiting screens the site's, the call the room's.
  let { children } = $props();
</script>

<div class="room shell">{@render children()}</div>

<style>
  .shell { min-height: 100vh; display: flex; flex-direction: column; background: var(--bg); }
</style>
