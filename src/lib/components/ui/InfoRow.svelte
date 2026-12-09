<script>
  // One name / value row of a summary (payment page: full minutes, total). Put rows inside <dl class="info">…</dl>
  // or use InfoRow alone: it renders its own <dl> when standalone is true. total: the big total line.
  /** @type {{ label: string, value: string | number, numeric?: boolean, total?: boolean, standalone?: boolean }} */
  let { label, value, numeric = false, total = false, standalone = false } = $props();
</script>

{#if standalone}
  <dl class="info"><div class="row" class:total><dt>{label}</dt><dd class:num={numeric || total}>{value}</dd></div></dl>
{:else}
  <div class="row" class:total><dt>{label}</dt><dd class:num={numeric || total}>{value}</dd></div>
{/if}

<style>
  .info { margin: 0; }
  .row { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-4); padding: var(--space-1) 0; font-size: var(--fs-body); }
  dt { color: var(--muted); }
  dd { margin: 0; text-align: right; }
  .total { padding-top: var(--space-3); margin-top: var(--space-1); border-top: 1px solid var(--line); }
  .total dt { color: var(--text); font-size: var(--fs-lead-s); font-weight: 600; }
  .total dd { font-size: var(--fs-total); font-weight: 700; }
</style>
