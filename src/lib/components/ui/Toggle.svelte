<script>
  // On / off setting: text on the left, switch on the right (Settings, Settings → AI).
  /** @type {{ title: string, hint?: string, checked?: boolean, name?: string, disabled?: boolean, onchange?: (checked: boolean) => void }} */
  let { title, hint, checked = $bindable(false), name, disabled = false, onchange } = $props();
</script>

<label class="row" class:disabled>
  <span class="text">
    <span class="title">{title}</span>
    {#if hint}<span class="hint">{hint}</span>{/if}
  </span>
  <input type="checkbox" role="switch" {name} {disabled} bind:checked onchange={() => onchange?.(checked)} />
</label>

<style>
  .row { min-height: 56px; display: flex; align-items: center; gap: 14px; padding: var(--space-2) 0; cursor: pointer; }
  .disabled { cursor: not-allowed; opacity: 0.7; }
  .text { flex: 1 1 auto; display: flex; flex-direction: column; line-height: 1.35; }
  .title { font-weight: 600; }
  .hint { font-size: var(--fs-small); color: var(--muted); }
  input { width: 22px; height: 22px; margin: 0; flex-shrink: 0; }
</style>
