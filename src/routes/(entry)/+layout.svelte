<script>
  // Login, signup, password reset and the room code: short header (logo, «to the main page», language), card in the middle.
  import SiteHeader from '#lib/components/layout/SiteHeader.svelte';

  let { children } = $props();
</script>

<div class="entry">
  <SiteHeader variant="minimal" />
  <main>{@render children()}</main>
</div>

<style>
  .entry { min-height: 100vh; display: flex; flex-direction: column; }
  main { flex: 1 1 auto; display: flex; align-items: center; justify-content: center; padding: 40px var(--space-5); }
  @media (max-width: 480px) { main { padding: var(--space-5) var(--space-3); align-items: flex-start; } }
</style>
