<script>
  import business from '#config/business.js';
  import ChangeForm from '#lib/features/account-changes/ChangeForm.svelte';
  import EmailCodeForm from '#lib/features/auth/EmailCodeForm.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t(`change.${data.kind}.title`)}</title></svelte:head>

{#if data.step === 'code' && data.token}
  <EmailCodeForm
    step={t(`change.${data.kind}.title`)}
    title={t('change.code.title')}
    lead={t('change.code.lead', { email: data.sentTo, min: business.emailCodeMinutes })}
    submit={t('change.code.submit')}
    token={data.token}
    resendAt={data.resendAt}
    back={{ href: '/account', label: t('ui.cancel') }}
    footer={t(`change.${data.kind}.after`)}
    {form}
  />
{:else}
  <ChangeForm kind={data.kind} email={data.email} {form} />
{/if}
