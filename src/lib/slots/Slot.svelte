<script>
  // A slot on a page (spec 5.1). An enabled AI feature fills it; otherwise the usual content (children) shows.
  // enabled — ids of AI features the server allowed for this page (empty until the AI stages).
  import { slotComponent } from '#lib/ai-features/registry.js';

  /** @type {{ name: string, enabled?: string[], props?: Record<string, unknown>, children?: import('svelte').Snippet }} */
  let { name, enabled = [], props = {}, children } = $props();

  const loader = $derived(slotComponent(name, enabled));
</script>

{#if loader}
  {#await loader()}
    {@render children?.()}
  {:then mod}
    <mod.default {...props} />
  {:catch}
    {@render children?.()}
  {/await}
{:else}
  {@render children?.()}
{/if}
