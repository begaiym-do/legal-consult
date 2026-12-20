<script>
  // «Nothing here yet» block with the scales illustration (empty cabinet).
  /** @type {{ title: string, text?: string, image?: boolean, children?: import('svelte').Snippet }} */
  let { title, text, image = true, children } = $props();
</script>

<div class="empty">
  {#if image}<img src="/illustration-scales.jpg" alt="" width="1600" height="1067" />{/if}
  <h3>{title}</h3>
  {#if text}<p>{text}</p>{/if}
  {@render children?.()}
</div>

<style>
  .empty {
    padding: 40px var(--space-6); border-radius: var(--radius-xl); background: var(--surface); border: 1.5px dashed var(--line);
    display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px;
  }
  img { display: block; width: 100%; max-width: 440px; height: auto; border-radius: var(--radius-l); margin-bottom: 6px; }
  h3 { margin: 0; font-size: var(--fs-h2-s); }
  p { margin: 0; font-size: var(--fs-lead-s); color: var(--muted); max-width: 420px; }
</style>
