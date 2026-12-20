<script>
  // «—— no cabinet yet? ——» between the form and the second way.
  /** @type {{ text: string }} */
  let { text } = $props();
</script>

<div class="divider"><span></span>{text}<span></span></div>

<style>
  .divider { display: flex; align-items: center; gap: var(--space-3); color: var(--muted); font-size: var(--fs-small); }
  span { flex: 1 1 auto; height: 1px; background: var(--line); }
</style>
