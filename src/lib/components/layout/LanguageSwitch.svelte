<script>
  // RU / KY switch. Works without JavaScript: the form posts the choice to /api/lang.
  import { page } from '$app/state';
  import { useI18n } from '#lib/i18n/context.js';
  import { LANGS } from '#lib/i18n/languages.js';

  const { t, lang } = useI18n();
</script>

{#if LANGS.length > 1}
  <form method="POST" action="/api/lang" class="switch" role="group" aria-label={t('lang.group')}>
    <input type="hidden" name="back" value={page.url.pathname + page.url.search} />
    {#each LANGS as code (code)}
      <button type="submit" name="lang" value={code} aria-pressed={lang() === code}>{t(`lang.${code}`)}</button>
    {/each}
  </form>
{/if}

<style>
  .switch { display: flex; padding: var(--space-1); gap: var(--space-1); border-radius: var(--radius-m); background: var(--surface-2); }
  button {
    min-width: 56px; height: var(--tap-min); border: 0; border-radius: var(--radius-s);
    background: transparent; color: var(--muted); font-weight: 600; font-size: var(--fs-note); cursor: pointer;
  }
  button[aria-pressed='true'] { background: var(--surface); color: var(--text); box-shadow: 0 1px 2px rgb(0 0 0 / 0.12); }
</style>
