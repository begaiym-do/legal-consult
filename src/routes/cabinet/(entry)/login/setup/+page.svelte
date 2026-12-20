<script>
  import LawyerAuthPanel from '#lib/features/lawyer-auth/LawyerAuthPanel.svelte';
  import TwoFactorSetup from '#lib/features/lawyer-auth/TwoFactorSetup.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('security.title')}</title></svelte:head>

<LawyerAuthPanel step={2} title={t('security.title')} lead={t('lawyer.setup.lead')}>
  {#if form?.enroll ?? data.enroll}
    <TwoFactorSetup enroll={form?.enroll ?? data.enroll} action={data.keep ? '?keep=1' : ''} submit={t('security.enable')} {form} />
  {/if}
</LawyerAuthPanel>
