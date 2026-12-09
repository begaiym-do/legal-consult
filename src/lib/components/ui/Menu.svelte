<script>
  // Pop-up list of actions with a heading (room: connection menu). The parent places it and opens it.
  import Icon from './Icon.svelte';

  /**
   * @type {{ open?: boolean, label: string, heading?: string, current?: string,
   *   items: Array<{ id: string, title: string, hint?: string, icon?: string }>, onselect?: (id: string) => void }}
   */
  let { open = $bindable(false), label, heading, current, items, onselect } = $props();
  /** @type {HTMLElement | undefined} */
  let menu = $state();

  $effect(() => {
    if (open) menu?.querySelector('button')?.focus();
  });

  function key(e) {
    if (e.key === 'Escape') open = false;
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const buttons = [...(menu?.querySelectorAll('button') ?? [])];
    const i = buttons.indexOf(/** @type {HTMLButtonElement} */ (document.activeElement));
    buttons[(i + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus();
  }
</script>

{#if open}
  <section class="menu" aria-label={label} bind:this={menu}>
    {#if heading || current}
      <div class="head">
        {#if heading}<span class="eyebrow">{heading}</span>{/if}
        {#if current}<span class="current">{current}</span>{/if}
      </div>
    {/if}
    <div class="items" role="menu" aria-label={label} tabindex="-1" onkeydown={key}>
    {#each items as item (item.id)}
      <button type="button" role="menuitem" onclick={() => { open = false; onselect?.(item.id); }}>
        {#if item.icon}<Icon name={item.icon} />{/if}
        <span class="text">
          <span class="title">{item.title}</span>
          {#if item.hint}<span class="hint">{item.hint}</span>{/if}
        </span>
      </button>
    {/each}
    </div>
  </section>
{/if}

<style>
  .menu {
    width: 400px; max-width: calc(100vw - 32px); padding: var(--space-2); border-radius: var(--radius-l);
    background: var(--surface); border: 1.5px solid var(--primary); box-shadow: var(--shadow-pop);
    display: flex; flex-direction: column; gap: var(--space-1);
  }
  .items { display: flex; flex-direction: column; gap: var(--space-1); }
  .head { padding: 10px 12px var(--space-2); display: flex; flex-direction: column; gap: 2px; }
  .eyebrow { font-size: var(--fs-xs); font-weight: 600; color: var(--muted); letter-spacing: 0.04em; text-transform: uppercase; }
  .current { font-weight: 600; }
  button {
    min-height: 64px; padding: 10px 12px; border: 0; border-radius: var(--radius-field); background: transparent;
    color: var(--text); text-align: left; display: flex; gap: var(--space-3); align-items: flex-start; cursor: pointer;
  }
  button:hover, button:focus-visible { background: var(--surface-2); }
  .text { display: flex; flex-direction: column; line-height: 1.35; }
  .title { font-size: var(--fs-body); font-weight: 600; }
  .hint { font-size: var(--fs-small); color: var(--muted); }
</style>
