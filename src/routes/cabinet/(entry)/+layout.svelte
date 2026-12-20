<script>
  // Lawyer login, code, first setup and password reset (CabinetLogin, CabinetLoginVerify): cabinet header with
  // the language only, illustration on the left, form on the right. On a phone — the form only.
  import Brand from '#lib/components/layout/Brand.svelte';
  import LanguageSwitch from '#lib/components/layout/LanguageSwitch.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { children } = $props();
  const { t } = useI18n();
</script>

<div class="cab entry">
  <header class="header">
    <Brand variant="cabinet" />
    <LanguageSwitch />
  </header>
  <div class="split">
    <div class="art">
      <img src="/illustration-scales.jpg" alt={t('lawyer.illustrationAlt')} width="1600" height="1067" />
    </div>
    <main>{@render children()}</main>
  </div>
</div>

<style>
  .entry { min-height: 100vh; display: flex; flex-direction: column; background: var(--bg); color: var(--text); }
  .header {
    display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); padding: 14px var(--space-5);
    background: var(--surface); border-bottom: 1px solid var(--line);
  }
  .split { flex: 1 1 auto; display: grid; grid-template-columns: 1fr 1fr; }
  .art { background: var(--surface-2); display: flex; align-items: center; justify-content: center; padding: var(--space-6); }
  img { width: 100%; max-width: 560px; height: auto; border-radius: var(--radius-xl); border: 1px solid var(--line); }
  main { display: flex; justify-content: center; align-items: flex-start; padding: 80px var(--space-7) var(--space-7); }
  @media (max-width: 900px) {
    .split { grid-template-columns: 1fr; }
    .art { display: none; }
    main { padding: var(--space-6) var(--space-4); }
  }
</style>
