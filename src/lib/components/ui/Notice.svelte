<script>
  // Coloured message block: danger (wrong e-mail or password), warn (too many attempts),
  // info (grey hint), ok, ai (purple), note (calm peach: the bank note in Payments). Errors and warnings are announced by screen readers.
  import Icon from './Icon.svelte';

  /** @type {{ tone?: 'danger' | 'warn' | 'info' | 'ok' | 'ai' | 'note', title?: string, icon?: string | false, children?: import('svelte').Snippet }} */
  let { tone = 'info', title, icon, children } = $props();

  const defaults = { danger: 'alert', warn: 'clock', info: 'info', ok: 'okCircle', ai: 'sparkle', note: 'lock' };
  const iconName = $derived(icon === false ? null : (icon ?? defaults[tone]));
</script>

<div class="notice {tone}" role={tone === 'danger' || tone === 'warn' ? 'alert' : undefined}>
  {#if iconName}<Icon name={iconName} />{/if}
  <span>{#if title}<strong>{title}</strong>{' '}{/if}{@render children?.()}</span>
</div>

<style>
  .notice {
    display: flex; gap: 10px; align-items: flex-start; padding: 14px var(--space-4); border-radius: var(--radius-m);
    font-size: var(--fs-note); line-height: 1.45; border: 1px solid transparent;
  }
  .notice :global(svg) { margin-top: 1px; }
  .danger { background: var(--danger-soft); border-color: var(--danger-line); color: var(--danger); }
  .warn { background: var(--warn-bg); border-color: var(--warn-line); color: var(--warn-text); }
  .info { background: var(--surface-2); color: var(--muted); }
  .ok { background: var(--ok-bg); border-color: var(--ok-line); color: var(--ok-text); }
  .note { background: var(--peach, var(--surface-2)); border-color: var(--peach-line, var(--line)); color: var(--text); align-items: center; }
  .ai { background: var(--ai-soft); border-color: var(--ai-line); color: var(--text); }
  .ai :global(svg) { color: var(--ai); }
</style>
