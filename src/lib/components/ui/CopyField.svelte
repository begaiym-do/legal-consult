<script>
  // A value with a copy button: requisites rows, the payment code, the room link.
  // tone: 'plain' — grey row; 'highlight' — framed block with a big value (payment code). size 'l' — bigger value (room link).
  import Icon from './Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ label: string, value: string, display?: string, hint?: string, tone?: 'plain' | 'highlight',
   *   size?: 'm' | 'l', copyable?: boolean }}
   */
  let { label, value, display, hint, tone = 'plain', size = 'm', copyable = true } = $props();

  const { t } = useI18n();
  let copied = $state(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      copied = false;
    }
  }
</script>

<div class="copy {tone} {size}">
  <div class="text">
    <span class="label">{label}</span>
    <span class="value">{display ?? value}</span>
    {#if hint}<span class="hint">{hint}</span>{/if}
  </div>
  {#if copyable}
    <button type="button" onclick={copy} aria-label="{t('ui.copy')}: {label}">
      <Icon name={copied ? 'check' : 'copy'} size={16} />
      <span aria-live="polite">{copied ? t('ui.copied') : t('ui.copy')}</span>
    </button>
  {/if}
</div>

<style>
  .copy { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) 14px; border-radius: var(--radius-m); background: var(--surface-2); }
  .l { padding: 14px var(--space-4); border-radius: var(--radius-card-s); }
  .highlight { padding: 14px var(--space-4); background: var(--primary-soft); border: 2px solid var(--primary); }
  .text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; line-height: 1.35; }
  .label { font-size: var(--fs-small); color: var(--muted); }
  .highlight .label { color: var(--text); font-weight: 600; }
  .value { font-weight: 600; overflow-wrap: anywhere; }
  .l .value { font-size: var(--fs-name); font-weight: 700; }
  .highlight .value { font-size: var(--fs-h2); font-weight: 700; letter-spacing: 0.08em; font-variant-numeric: tabular-nums; }
  .hint { font-size: var(--fs-small); color: var(--muted); }
  button {
    min-height: var(--tap-min); padding: 0 var(--space-3); border-radius: var(--radius-field); border: 1px solid var(--line);
    background: var(--surface); color: var(--text); font-size: var(--fs-note); font-weight: 500;
    display: inline-flex; align-items: center; gap: 6px; cursor: pointer; flex-shrink: 0;
  }
  /* on a phone the copy button is an icon (PayPhone); its name stays for screen readers */
  @media (max-width: 600px) {
    button { width: var(--tap-min); padding: 0; justify-content: center; }
    button span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  }
</style>
