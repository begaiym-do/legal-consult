<script>
  // Hint for clients who already booked: open the WhatsApp link and enter the code.
  import { useI18n } from '#lib/i18n/context.js';
  const { t } = useI18n();
</script>

<p class="hint">{t('roomCode.hint')}</p>

<style>
  .hint { margin: 0; padding: var(--space-3) var(--space-4); border-radius: var(--radius-m); background: var(--surface-2); font-size: var(--fs-note); max-width: 560px; }
</style>
