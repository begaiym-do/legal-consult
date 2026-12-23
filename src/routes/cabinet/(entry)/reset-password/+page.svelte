<script>
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import NewPasswordForm from '#lib/features/auth/NewPasswordForm.svelte';
  import ResetRequestForm from '#lib/features/auth/ResetRequestForm.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('auth.reset.title')}</title></svelte:head>

<div class="wrap">
  {#if form?.changed}
    <AuthCard badge="done" title={t('auth.reset.doneTitle')} lead={t('lawyer.reset.doneLead')}>
      <Button variant="strong" size="l" href="/cabinet/login" full>{t('nav.login')}</Button>
    </AuthCard>
  {:else if data.token}
    <NewPasswordForm email={data.email} showLogoutOthers={false} button="strong" action="?/password&token={encodeURIComponent(data.token)}" {form} />
  {:else}
    <ResetRequestForm action="?/request" button="strong" loginHref="/cabinet/login" lead={t('lawyer.reset.lead')} {form} />
  {/if}
</div>

<style>
  .wrap { width: 100%; max-width: 460px; }
</style>
