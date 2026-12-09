<script>
  // Short line shown in place of an AI feature that is off or did not answer (spec 3.11). The usual path stays.
  import Icon from '../ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  const { t } = useI18n();
</script>

<p class="off" role="status"><Icon name="sparkle" size={16} />{t('ai.unavailable')}</p>

<style>
  .off { margin: 0; display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-small); color: var(--muted); }
</style>
