<script>
  // On / off setting: text on the left, switch on the right (Settings, Settings → AI).
  // extra: a small field before the switch (Settings → Connection: "after [30] sec").
  /**
   * @type {{ title: string, hint?: string, checked?: boolean, name?: string, disabled?: boolean,
   *   onchange?: (checked: boolean, input: HTMLInputElement) => void, extra?: import('svelte').Snippet }}
   */
  let { title, hint, checked = $bindable(false), name, disabled = false, onchange, extra } = $props();
</script>

<label class="row" class:disabled>
  <span class="text">
    <span class="title">{title}</span>
    {#if hint}<span class="hint">{hint}</span>{/if}
  </span>
  {@render extra?.()}
  <input type="checkbox" role="switch" {name} {disabled} bind:checked onchange={(e) => onchange?.(checked, e.currentTarget)} />
</label>

<style>
  .row { min-height: 56px; display: flex; flex-wrap: wrap; align-items: center; gap: 14px; padding: var(--space-2) 0; cursor: pointer; }
  .disabled { cursor: not-allowed; opacity: 0.7; }
  .text { flex: 1 1 160px; display: flex; flex-direction: column; line-height: 1.35; }
  .title { font-weight: 600; }
  .hint { font-size: var(--fs-small); color: var(--muted); }
  input { width: 22px; height: 22px; margin: 0; flex-shrink: 0; }
</style>
