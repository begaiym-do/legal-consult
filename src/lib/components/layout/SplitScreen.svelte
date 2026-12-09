<script>
  // Two columns: wide main part and a side panel (cabinet with assistant, room with side tabs).
  // On a phone the panel goes under the main part.
  /** @type {{ main: import('svelte').Snippet, aside?: import('svelte').Snippet, asideLabel?: string, gap?: 'm' | 'l' }} */
  let { main, aside, asideLabel, gap = 'm' } = $props();
</script>

<div class="split {gap}">
  <div class="main">{@render main()}</div>
  {#if aside}<aside aria-label={asideLabel}>{@render aside()}</aside>{/if}
</div>

<style>
  .split { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--space-4); }
  .l { gap: 20px; }
  .main { flex: 999 1 640px; min-width: 0; align-self: stretch; display: flex; flex-direction: column; }
  aside { flex: 1 1 280px; min-width: 0; }
</style>
