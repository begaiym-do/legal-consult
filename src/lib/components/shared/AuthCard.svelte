<script>
  // Card of every client login, signup and reset screen (ClientLogin, ClientSignup, ClientReset):
  // optional step line, serif title, lead text, then the form.
  // badge: round icon above the title — 'done' (green tick: created, changed) or 'mail' (check your e-mail).
  import Icon from '#lib/components/ui/Icon.svelte';

  /**
   * @type {{ step?: string, title: string, lead?: string, badge?: 'done' | 'mail',
   *   children: import('svelte').Snippet, wide?: boolean }}
   */
  let { step, title, lead, badge, children, wide = false } = $props();
  const id = $props.id();
</script>

<section class="card" class:wide aria-labelledby={id}>
  <div class="head">
    {#if badge}<span class="badge {badge}"><Icon name={badge === 'done' ? 'check' : 'mail'} size={28} /></span>{/if}
    {#if step}<span class="step">{step}</span>{/if}
    <h1 {id}>{title}</h1>
    {#if lead}<p class="lead">{lead}</p>{/if}
  </div>
  {@render children()}
</section>

<style>
  .card {
    width: 100%; max-width: var(--card-max); box-sizing: border-box; padding: var(--card-pad-y) var(--card-pad-x);
    border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line);
    box-shadow: var(--shadow-card); display: flex; flex-direction: column; gap: var(--card-gap);
  }
  .wide { max-width: 600px; }
  .head { display: flex; flex-direction: column; gap: var(--space-2); }
  .badge {
    width: 56px; height: 56px; border-radius: var(--radius-pill); display: flex; align-items: center;
    justify-content: center; margin-bottom: var(--space-2);
  }
  .done { background: var(--accent-soft); color: var(--accent); }
  .mail { background: var(--primary-soft); color: var(--primary); }
  .step { font-size: var(--fs-small); font-weight: 600; color: var(--muted); }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h1-s); line-height: 1.15; font-weight: 700; }
  .lead { margin: 0; font-size: var(--fs-lead-s); color: var(--muted); }
  @media (max-width: 480px) {
    .card { padding: var(--space-5) var(--space-4); border-radius: var(--radius-card-s); }
    h1 { font-size: var(--fs-modal); }
  }
</style>
