<script>
  // 'Assistant' in the cabinet greeting (CabinetMain, assistant): opens and closes the panel.
  // ui is a small state the page shares between this button and the panel (cabinet.aside).
  import Button from '#lib/components/ui/Button.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ ui: { open: boolean } }} */
  let { ui } = $props();
  const { t } = useI18n();
</script>

<Button variant="ai" icon="sparkle" pressed={ui.open} aria-controls="assistant-panel" onclick={() => (ui.open = !ui.open)}>{t('assistant.title')}</Button>
