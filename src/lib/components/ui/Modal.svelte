<script>
  // Dialog window over a dimmed page (native <dialog>: keeps focus inside, Esc closes).
  import Icon from './Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ open?: boolean, title: string, subtitle?: string, width?: number, center?: boolean,
   *   closable?: boolean, onclose?: () => void, children: import('svelte').Snippet, actions?: import('svelte').Snippet }}
   */
  let { open = $bindable(false), title, subtitle, width = 580, center = false, closable = true, onclose, children, actions } = $props();

  const { t } = useI18n();
  const id = $props.id();
  /** @type {HTMLDialogElement | undefined} */
  let dialog = $state();

  $effect(() => {
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  });

  function close() {
    open = false;
    onclose?.();
  }
</script>

<dialog bind:this={dialog} aria-labelledby="{id}-title" style:--w="{width}px" onclose={close} oncancel={(e) => { if (!closable) e.preventDefault(); }}>
  {#if closable}
    <button type="button" class="x" aria-label={t('ui.close')} onclick={close}><Icon name="close" /></button>
  {/if}
  <div class="body">
    <div class:center>
      <h2 id="{id}-title">{title}</h2>
      {#if subtitle}<p class="sub">{subtitle}</p>{/if}
    </div>
    {@render children()}
    {#if actions}<div class="actions">{@render actions()}</div>{/if}
  </div>
</dialog>

<style>
  dialog {
    width: calc(100% - 32px); max-width: var(--w); padding: 0; border-radius: var(--radius-modal);
    background: var(--surface); color: var(--text); border: 1.5px solid var(--modal-border); box-shadow: var(--shadow-modal);
  }
  dialog::backdrop { background: var(--overlay); }
  .x {
    position: absolute; top: 12px; right: 12px; width: var(--tap-min); height: var(--tap-min); border-radius: 50%;
    border: 1.5px solid var(--strong); background: var(--surface); color: var(--text);
    display: flex; align-items: center; justify-content: center; cursor: pointer;
  }
  .body { padding: var(--space-5) 28px 28px; display: flex; flex-direction: column; gap: 18px; }
  .center { text-align: center; }
  h2 { margin: 0; padding-right: 48px; font-size: var(--fs-modal); }
  .center h2 { padding: 0 48px; }
  .sub { margin: var(--space-1) 0 0; color: var(--muted); }
  .actions { display: flex; flex-direction: column; gap: 10px; }
</style>
