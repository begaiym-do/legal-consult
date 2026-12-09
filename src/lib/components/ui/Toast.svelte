<script>
  // Dark message at the top of the screen (room: the lawyer switched to audio).
  import Icon from './Icon.svelte';

  /** @type {{ open?: boolean, title: string, text?: string, icon?: string }} */
  let { open = true, title, text, icon = 'info' } = $props();
</script>

<div class="toast" role="status" aria-live="polite">
  {#if open}
    <span class="badge"><Icon name={icon} /></span>
    <div class="text">
      <span class="title">{title}</span>
      {#if text}<span class="sub">{text}</span>{/if}
    </div>
  {/if}
</div>

<style>
  .toast:empty { display: none; }
  .toast {
    width: 560px; max-width: calc(100% - 48px); padding: var(--space-4) 18px; border-radius: var(--radius-l);
    background: var(--toast-bg); color: var(--toast-text); box-shadow: var(--shadow-pop);
    display: flex; gap: 14px; align-items: flex-start;
  }
  .badge { width: 40px; height: 40px; flex-shrink: 0; border-radius: 50%; background: var(--toast-badge); display: flex; align-items: center; justify-content: center; }
  .text { display: flex; flex-direction: column; gap: 2px; }
  .title { font-size: var(--fs-lead-s); font-weight: 700; }
  .sub { font-size: var(--fs-note); color: var(--toast-muted); }
</style>
