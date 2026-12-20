<script>
  // Help when the phone is not at hand (CabinetLoginLost): three ways back in. The admin contact is in config/site.js.
  import site from '#config/site.js';
  import { useI18n } from '#lib/i18n/context.js';

  const { t } = useI18n();
  const admin = $derived(site.adminContact || t('lawyer.adminUnknown'));
  const items = ['newPhone', 'spare', 'admin'];
</script>

<section class="help" aria-labelledby="lost-title">
  <h2 id="lost-title">{t('lawyer.lost.title')}</h2>
  <ol>
    {#each items as k (k)}
      <li><strong>{t(`lawyer.lost.${k}.title`)}</strong> {t(`lawyer.lost.${k}.text`, { admin })}</li>
    {/each}
  </ol>
</section>

<style>
  .help { padding: 20px; border-radius: var(--radius-l); background: var(--surface-2); border: 1px solid var(--line); }
  h2 { font-family: var(--font-ui); margin: 0 0 var(--space-3); font-size: var(--fs-h3); font-weight: 700; }
  ol { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: var(--space-2); font-size: var(--fs-note); }
</style>
