<script>
  import Offline from '#lib/features/install-app/Offline.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  const { t } = useI18n();
</script>

<svelte:head><title>{t('offline.title')}</title><meta name="robots" content="noindex" /></svelte:head>
<Offline />
