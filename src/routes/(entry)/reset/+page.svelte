<script>
  import ResetRequestForm from '#lib/features/auth/ResetRequestForm.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('auth.reset.title')}</title></svelte:head>

<ResetRequestForm {form} />
