<script>
  // One titled group of examples in the showcase.
  /** @type {{ id: string, title: string, children: import('svelte').Snippet }} */
  let { id, title, children } = $props();
</script>

<section {id} aria-labelledby="{id}-title">
  <h2 id="{id}-title">{title}</h2>
  <div class="items">{@render children()}</div>
</section>

<style>
  section { display: flex; flex-direction: column; gap: var(--space-4); padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); }
  h2 { margin: 0; font-size: var(--fs-h2-s); }
  .items { display: flex; flex-direction: column; gap: var(--space-5); }
  .items :global(.demo-row) { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; }
  .items :global(.demo-grid) { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: var(--space-4); align-items: start; }
</style>
