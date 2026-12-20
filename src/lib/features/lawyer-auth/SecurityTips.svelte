<script>
  // Tips to keep access (CabinetSettingsSecurityOn). The admin contact is in config/site.js.
  import site from '#config/site.js';
  import { useI18n } from '#lib/i18n/context.js';

  const { t } = useI18n();
  const admin = $derived(site.adminContact || t('lawyer.adminUnknown'));
  const tips = ['two', 'backup', 'google', 'admin'];
</script>

<section class="tips" aria-labelledby="tips-title">
  <h2 id="tips-title">{t('security.tips.title')}</h2>
  <ul>
    {#each tips as k (k)}<li>{t(`security.tips.${k}`, { admin })}</li>{/each}
  </ul>
</section>

<style>
  .tips { padding: 20px var(--space-5); border-radius: var(--radius-l); background: var(--surface-2); border: 1px solid var(--line); }
  h2 { font-family: var(--font-ui); margin: 0 0 var(--space-3); font-size: var(--fs-h3); font-weight: 700; }
  ul { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: var(--space-1); font-size: var(--fs-note); }
</style>
