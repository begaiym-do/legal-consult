<script>
  // The main action of the site: book a consultation → /book.
  import Button from '../ui/Button.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ full?: boolean }} */
  let { full = false } = $props();
  const { t } = useI18n();
</script>

<Button variant="primary" size="l" href="/book" {full}>{t('cta.book')}</Button>
