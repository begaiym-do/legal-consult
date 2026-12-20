<script>
  // RU / KY switch. Works without JavaScript: the form posts the choice to /api/lang.
  import { page } from '$app/state';
  import { useI18n } from '#lib/i18n/context.js';
  import { LANGS } from '#lib/i18n/languages.js';
  import SegmentedControl from '../ui/SegmentedControl.svelte';

  const { t, lang } = useI18n();
  const options = $derived(LANGS.map((code) => ({ value: code, label: t(`lang.${code}`) })));
</script>

{#if LANGS.length > 1}
  <form method="POST" action="/api/lang">
    <input type="hidden" name="back" value={page.url.pathname + page.url.search} />
    <SegmentedControl {options} value={lang()} label={t('lang.group')} name="lang" />
  </form>
{/if}
