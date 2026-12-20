<script>
  // Shared frame of every form field: label, optional note, hint and error under the control.
  /**
   * @type {{ id: string, label: string, note?: string, hint?: string, error?: string,
   *   labelAside?: import('svelte').Snippet, children: import('svelte').Snippet }}
   */
  let { id, label, note, hint, error, labelAside, children } = $props();
</script>

<div class="field">
  <div class="top">
    <label for={id}>{label}{#if note}<span class="note">{' — '}{note}</span>{/if}</label>
    {@render labelAside?.()}
  </div>
  {@render children()}
  {#if error}
    <span class="error" id="{id}-error">{error}</span>
  {:else if hint}
    <span class="hint" id="{id}-hint">{hint}</span>
  {/if}
</div>

<style>
  .field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .top { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); }
  label { font-size: var(--fs-note); font-weight: 600; }
  .note { font-weight: 400; color: var(--muted); }
  .hint { font-size: var(--fs-xs); color: var(--muted); }
  .error { font-size: var(--fs-small); color: var(--danger); font-weight: 500; }
</style>
