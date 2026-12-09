<script>
  // Side panel with tabs on top (room: law / transcript / assistant). Content of each tab is a snippet.
  import Tabs from '../ui/Tabs.svelte';

  /**
   * @type {{ tabs: Array<{ id: string, label: string, icon?: string, ai?: boolean }>, selected?: string,
   *   label: string, idPrefix?: string, panel: import('svelte').Snippet<[string]> }}
   */
  let { tabs, selected = $bindable(tabs[0]?.id), label, idPrefix = 'side', panel } = $props();
</script>

<div class="side">
  <Tabs {tabs} bind:selected {label} {idPrefix} />
  <div class="panel" role="tabpanel" id="{idPrefix}-{selected}-panel" aria-labelledby="{idPrefix}-{selected}" tabindex="0">
    {@render panel(selected)}
  </div>
</div>

<style>
  .side {
    display: flex; flex-direction: column; gap: var(--space-4); padding: var(--space-4) 20px 20px;
    border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); height: 100%;
  }
  .panel { flex: 1 1 auto; display: flex; flex-direction: column; gap: var(--space-3); }
</style>
