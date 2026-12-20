<script>
  // Small status label: today, upcoming, finished, matched, urgent…
  /** @type {{ tone?: 'neutral' | 'today' | 'soon' | 'done' | 'ok' | 'warn' | 'danger' | 'ai' | 'info', icon?: import('svelte').Snippet, children: import('svelte').Snippet }} */
  let { tone = 'neutral', icon, children } = $props();
</script>

<span class="chip {tone}">{@render icon?.()}{@render children()}</span>

<style>
  .chip {
    display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: var(--radius-pill);
    font-size: var(--fs-small); font-weight: 600; line-height: 1.4; border: 1px solid var(--line); white-space: nowrap;
  }
  .neutral { background: var(--surface-2); color: var(--text); }
  .today { background: var(--today, var(--warn-bg)); border-color: var(--today-line, var(--warn-line)); color: var(--text); }
  .soon { background: var(--soon, var(--ok-bg)); border-color: var(--soon-line, var(--ok-line)); color: var(--text); }
  .done { background: var(--done, var(--surface-2)); color: var(--muted); }
  .ok { background: var(--ok-bg); border-color: var(--ok-line); color: var(--ok-text); }
  .warn { background: var(--warn-bg); border-color: var(--warn-line); color: var(--warn-text); }
  .danger { background: var(--danger-soft); border-color: var(--danger-line); color: var(--danger); }
  .ai { background: var(--ai-soft); border-color: var(--ai-line); color: var(--ai); }
  .info { background: var(--primary-soft); border-color: transparent; color: var(--primary); }
</style>
