<script>
  // Tabs on a light track (room: document / law / video, law / transcript / assistant).
  // The page shows the content of the selected tab; arrow keys move between tabs.
  import Icon from './Icon.svelte';

  /** @type {{ tabs: Array<{ id: string, label: string, icon?: string, ai?: boolean }>, selected?: string, label: string, idPrefix?: string }} */
  let { tabs, selected = $bindable(tabs[0]?.id), label, idPrefix = 'tab' } = $props();

  function key(e, i) {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    const next = tabs[(i + dir + tabs.length) % tabs.length];
    selected = next.id;
    document.getElementById(`${idPrefix}-${next.id}`)?.focus();
  }
</script>

<div class="track" role="tablist" aria-label={label} style:--n={tabs.length}>
  {#each tabs as tab, i (tab.id)}
    <button
      type="button" role="tab" id="{idPrefix}-{tab.id}" aria-selected={selected === tab.id}
      aria-controls="{idPrefix}-{tab.id}-panel" tabindex={selected === tab.id ? 0 : -1} class:ai={tab.ai}
      onclick={() => (selected = tab.id)} onkeydown={(e) => key(e, i)}
    >
      {#if tab.icon}<Icon name={tab.icon} size={16} />{/if}{tab.label}
    </button>
  {/each}
</div>

<style>
  .track { display: grid; grid-template-columns: repeat(var(--n), minmax(max-content, 1fr)); overflow-x: auto; gap: var(--space-1); padding: var(--space-1); border-radius: var(--radius-m); background: var(--surface-2); }
  button {
    height: var(--tap-min); padding: 0 var(--space-2); white-space: nowrap; border: 0; border-radius: var(--radius-s); background: transparent; color: var(--muted);
    font-size: var(--fs-note); font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  }
  button[aria-selected='true'] { background: var(--surface); color: var(--text); box-shadow: var(--shadow-pressed); }
  button.ai { color: var(--ai); }
</style>
