<script>
  // Purple label on everything the AI made (spec 4.7, rule 14): prepared, translated, receipt checked…
  import Icon from './Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ kind?: 'prepared' | 'review' | 'translated' | 'receipt' | 'summary', text?: string }} */
  let { kind = 'prepared', text } = $props();
  const { t } = useI18n();
</script>

<span class="ai-badge"><Icon name="sparkle" size={14} />{text ?? t(`ai.label.${kind}`)}</span>

<style>
  .ai-badge {
    display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: var(--radius-pill);
    background: var(--ai-soft); color: var(--ai); border: 1px solid var(--ai-line); font-size: var(--fs-xs); font-weight: 600;
    align-self: flex-start;
  }
</style>
