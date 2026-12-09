<script>
  // Choice of one option on a light track: language, duration 30 / 60 / 90, connection type.
  // variant: 'shadow' — chosen option is raised (client side, cabinet nav); 'outline' — chosen option has a dark frame (cabinet forms).
  // With name, buttons submit the form (works without JavaScript), e.g. the language switch.
  /**
   * @type {{ options: Array<{ value: string, label: string }>, value?: string, label: string,
   *   variant?: 'shadow' | 'outline', stretch?: boolean, name?: string, onchange?: (value: string) => void }}
   */
  let { options, value = $bindable(), label, variant = 'shadow', stretch = false, name, onchange } = $props();

  function choose(v) {
    value = v;
    onchange?.(v);
  }
</script>

<div class="track {variant}" class:stretch role="group" aria-label={label} style:--n={options.length}>
  {#each options as option (option.value)}
    <button
      type={name ? 'submit' : 'button'} {name} value={option.value} aria-pressed={value === option.value}
      onclick={name ? undefined : () => choose(option.value)}
    >{option.label}</button>
  {/each}
</div>

<style>
  .track { display: flex; padding: var(--space-1); gap: var(--space-1); border-radius: var(--radius-m); background: var(--surface-2); }
  .stretch { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); }
  button {
    min-width: 56px; height: var(--tap-min); padding: 0 var(--space-3); border: 0; border-radius: var(--radius-s);
    background: transparent; color: var(--muted); font-weight: 600; font-size: var(--fs-note); cursor: pointer;
  }
  .outline button { color: var(--text); }
  .shadow button[aria-pressed='true'] { background: var(--surface); color: var(--text); box-shadow: var(--shadow-pressed); }
  .outline button[aria-pressed='true'] { background: var(--surface); border: 1.5px solid var(--strong); font-weight: 700; }
</style>
