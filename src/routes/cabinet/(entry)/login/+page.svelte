<script>
  import CabinetLoginForm from '#lib/features/lawyer-auth/CabinetLoginForm.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('lawyer.login.title')}</title></svelte:head>

<CabinetLoginForm {form} />
