<script>
  import business from '#config/business.js';
  import EmailCodeForm from '#lib/features/auth/EmailCodeForm.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('auth.verify.title')}</title></svelte:head>

<EmailCodeForm
  step={`${t('auth.step', { n: 2 })} · ${t('auth.verify.stepName')}`}
  title={t('auth.verify.title')}
  lead={t('auth.verify.lead', { email: data.email })}
  submit={t('auth.verify.submit')}
  token={data.token}
  resendAt={data.resendAt}
  back={{ href: '/signup', label: t('auth.verify.changeEmail') }}
  footer={t('auth.verify.footer', { min: business.emailCodeMinutes })}
  {form}
/>
