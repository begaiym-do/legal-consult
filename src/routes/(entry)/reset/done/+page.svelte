<script>
  import Button from '#lib/components/ui/Button.svelte';
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  const { t } = useI18n();
</script>

<svelte:head><title>{t('auth.reset.doneTitle')}</title></svelte:head>

<AuthCard badge="done" title={t('auth.reset.doneTitle')} lead={t('auth.reset.doneLead')}>
  <Button variant="primary" size="l" href="/login" full>{t('nav.login')}</Button>
</AuthCard>

