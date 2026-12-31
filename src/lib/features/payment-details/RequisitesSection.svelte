<script>
  // One card of the requisites settings: title, lead text, an optional switch on the right, then the fields.
  /** @type {{ id: string, title: string, lead?: string, aside?: import('svelte').Snippet, children: import('svelte').Snippet, tone?: 'plain' | 'soft' }} */
  let { id, title, lead, aside, children, tone = 'plain' } = $props();
</script>

<section class="card {tone}" aria-labelledby={id}>
  <div class="head">
    <div class="titles">
      <h2 {id}>{title}</h2>
      {#if lead}<p class="lead">{lead}</p>{/if}
    </div>
    {#if aside}<div class="aside">{@render aside()}</div>{/if}
  </div>
  {@render children()}
</section>

<style>
  .card { padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-4); }
  .card.soft { background: var(--warn-bg); border-color: var(--warn-line); }
  .head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2) var(--space-4); }
  .titles { flex: 1 1 300px; }
  h2 { margin: 0 0 var(--space-1); font-family: var(--font-serif); font-size: var(--fs-h2-s); font-weight: 700; }
  .lead { margin: 0; color: var(--muted); font-size: var(--fs-small); }
  @media (max-width: 600px) { .card { padding: var(--space-4); } }
</style>
