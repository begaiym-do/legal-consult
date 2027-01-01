<script>
  // Settings (CabinetSettings): title and the list of tabs. Only the tabs that already work are shown.
  import { page } from '$app/state';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { children } = $props();
  const { t } = useI18n();
  const tabs = [
    { href: '/cabinet/settings/connection', label: 'settings.tab.connection', icon: 'wifi' },
    { href: '/cabinet/settings/security', label: 'settings.tab.security', icon: 'lock' },
    { href: '/cabinet/settings/schedule', label: 'settings.tab.schedule', icon: 'calendar' },
    { href: '/cabinet/settings/payment', label: 'requisites.title', icon: 'card' },
    { href: '/cabinet/settings/ai', label: 'settings.tab.ai', icon: 'sparkle' }
  ];
</script>

<div class="settings">
  <h1>{t('cabinet.nav.settings')}</h1>
  <nav aria-label={t('settings.tabs')}>
    {#each tabs as tab (tab.href)}
      <a href={tab.href} aria-current={page.url.pathname.startsWith(tab.href) ? 'page' : undefined}>
        <Icon name={tab.icon} size={18} />{t(tab.label)}
      </a>
    {/each}
  </nav>
  <div class="content">{@render children()}</div>
</div>

<style>
  .settings { max-width: 1000px; display: flex; flex-direction: column; gap: 20px; }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2); font-weight: 700; }
  nav { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  nav a {
    min-height: 48px; padding: 0 14px; border-radius: var(--radius-field); display: inline-flex; align-items: center; gap: 10px;
    border: 1px solid transparent; color: var(--text); font-size: var(--fs-body); font-weight: 600; text-decoration: none;
  }
  nav a[aria-current='page'] { background: var(--surface); border-color: var(--line); }
  .content { display: flex; flex-direction: column; gap: 20px; }
</style>
