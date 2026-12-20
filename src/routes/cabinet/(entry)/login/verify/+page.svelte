<script>
  import TwoFactorPrompt from '#lib/features/lawyer-auth/TwoFactorPrompt.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('lawyer.verify.title')}</title></svelte:head>

<TwoFactorPrompt keep={data.keep} {form} />
