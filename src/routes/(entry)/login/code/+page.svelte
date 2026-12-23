<script>
  import business from '#config/business.js';
  import EmailCodeForm from '#lib/features/auth/EmailCodeForm.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('auth.code.title')}</title></svelte:head>

<EmailCodeForm
  step={`${t('auth.step', { n: 2 })} · ${t('auth.code.stepName')}`}
  title={t('auth.code.title')}
  lead={t('auth.code.lead', { email: data.email, min: business.emailCodeMinutes })}
  submit={t('auth.code.submit')}
  token={data.token}
  resendAt={data.resendAt}
  remember={false}
  back={{ href: '/login', label: t('auth.code.back') }}
  footer={t('auth.code.footer')}
  {form}
/>
