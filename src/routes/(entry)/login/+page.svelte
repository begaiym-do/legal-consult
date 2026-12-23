<script>
  import ClientLoginForm from '#lib/features/auth/ClientLoginForm.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('auth.login.title')}</title></svelte:head>

<ClientLoginForm {form} />
