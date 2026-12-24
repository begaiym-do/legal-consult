<script>
  // Button or link styled as a button. Variants and sizes follow the mockup:
  // primary (green / gold action), outline, secondary (light with border), strong (navy), ghost, ai, danger,
  // quiet-danger (red frame: "yes, end" in RoomEndConfirm).
  import Icon from './Icon.svelte';

  /**
   * @type {{
   *   variant?: 'primary' | 'outline' | 'secondary' | 'strong' | 'ghost' | 'ai' | 'danger' | 'quiet-danger',
   *   size?: 's' | 'm' | 'l', href?: string, type?: 'button' | 'submit', disabled?: boolean,
   *   full?: boolean, icon?: string, iconEnd?: string, label?: string, pressed?: boolean,
   *   onclick?: (e: MouseEvent) => void, children?: import('svelte').Snippet, [key: string]: unknown
   * }}
   */
  let {
    variant = 'secondary', size = 'm', href, type = 'button', disabled = false, full = false,
    icon, iconEnd, label, pressed, onclick, children, ...rest
  } = $props();

  const iconOnly = $derived(!children && !!label);
</script>

{#if href && !disabled}
  <a {href} class="btn {variant} {size}" class:full class:icon-only={iconOnly} aria-label={iconOnly ? label : undefined} {...rest}>
    {#if icon}<Icon name={icon} size={size === 'l' ? 20 : 18} />{/if}
    {@render children?.()}
    {#if iconEnd}<Icon name={iconEnd} size={18} />{/if}
  </a>
{:else}
  <button
    {type} {disabled} {onclick} class="btn {variant} {size}" class:full class:icon-only={iconOnly}
    aria-label={iconOnly ? label : undefined} aria-pressed={pressed} {...rest}
  >
    {#if icon}<Icon name={icon} size={size === 'l' ? 20 : 18} />{/if}
    {@render children?.()}
    {#if iconEnd}<Icon name={iconEnd} size={18} />{/if}
  </button>
{/if}

<style>
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2);
    border: 1px solid transparent; text-decoration: none; cursor: pointer; text-align: center;
    font-weight: 600; line-height: 1.2; transition: filter 0.15s;
  }
  .btn:hover:not(:disabled) { filter: brightness(0.96); }
  .s { min-height: var(--tap-min); padding: 0 14px; font-size: var(--fs-note); border-radius: var(--radius-field); }
  .m { min-height: var(--control-m); padding: 0 18px; font-size: var(--fs-body); border-radius: var(--radius-m); }
  .l { min-height: var(--control-xl); padding: 0 26px; font-size: var(--fs-lead-s); font-weight: 700; border-radius: var(--radius-m); gap: 10px; }
  .full { width: 100%; }
  .icon-only { padding: 0; width: var(--tap-min); }
  .icon-only.m { width: var(--control-m); }

  .primary { background: var(--accent); color: var(--on-accent); border: 1.5px solid var(--btn-primary-border); font-weight: 700; }
  .outline { background: transparent; color: var(--primary); border: 1.5px solid var(--primary); }
  .secondary { background: var(--surface); color: var(--text); border-color: var(--line); font-weight: 500; }
  .secondary.m, .secondary.l { font-weight: 600; }
  .strong { background: var(--strong); color: var(--on-strong); }
  .ghost { background: transparent; color: var(--primary); padding-left: var(--space-2); padding-right: var(--space-2); }
  .ai { background: var(--ai-soft); color: var(--ai); border: 1.5px solid var(--ai-line); }
  .danger { background: var(--danger); color: var(--on-danger); }
  .quiet-danger { background: var(--surface); color: var(--danger); border: 1px solid var(--danger); }
  .btn[aria-pressed='true'].ai { background: var(--ai); color: var(--surface); }
  .btn:disabled { background: var(--surface-2); color: var(--muted); border-color: transparent; cursor: not-allowed; }
  .btn:disabled.secondary { border-color: var(--line); background: var(--bg); }
  .btn:disabled.ghost { background: transparent; }
</style>
