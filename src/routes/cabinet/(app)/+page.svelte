<script>
  // Consultations list — stage 4. For now only a note, so the login can be checked end to end.
  import EmptyState from '#lib/components/ui/EmptyState.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  const { t } = useI18n();
</script>

<svelte:head><title>{t('cabinet.nav.consultations')}</title></svelte:head>

<EmptyState title={t('cabinet.nav.consultations')} text={t('lawyer.cabinet.soon')} />
