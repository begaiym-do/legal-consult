<script>
  import Button from '#lib/components/ui/Button.svelte';
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import NewPasswordForm from '#lib/features/auth/NewPasswordForm.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('auth.reset.newTitle')}</title></svelte:head>

{#if form?.error === 'LINK_INVALID'}
  <AuthCard title={t('auth.reset.newTitle')}>
    <FormMessage code="LINK_INVALID" />
    <Button variant="primary" size="l" href="/reset" full>{t('auth.reset.requestNew')}</Button>
  </AuthCard>
{:else}
  <NewPasswordForm email={data.email} {form} />
{/if}
