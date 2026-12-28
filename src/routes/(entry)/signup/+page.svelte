<script>
  import SignupForm from '#lib/features/auth/SignupForm.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('auth.signup.title')}</title></svelte:head>

<SignupForm privacyVersion={data.privacyVersion} form={form ?? (data.prefill ? { values: data.prefill } : null)} />
