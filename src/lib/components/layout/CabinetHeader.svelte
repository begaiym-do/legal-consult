<script>
  // Lawyer cabinet header: logo, sections, lawyer name, log out, language.
  // The count of receipts waiting for the lawyer comes from the cabinet layout; 0 hides the badge.
  import { page } from '$app/state';
  import { useI18n } from '#lib/i18n/context.js';
  import Brand from './Brand.svelte';
  import LanguageSwitch from './LanguageSwitch.svelte';
  import Avatar from '../ui/Avatar.svelte';
  import Icon from '../ui/Icon.svelte';

  /** @type {{ lawyerName: string, initials: string, pendingPayments?: number, current?: string }} */
  let { lawyerName, initials, pendingPayments = 0, current } = $props();
  const { t } = useI18n();

  const sections = [
    { href: '/cabinet', label: 'cabinet.nav.consultations' },
    { href: '/cabinet/payments', label: 'cabinet.nav.payments', badge: true },
    { href: '/cabinet/settings', label: 'cabinet.nav.settings' }
  ];
  const path = $derived(current ?? page.url.pathname);
  /** @param {string} href */
  const isCurrent = (href) => (href === '/cabinet' ? path === href || path.startsWith('/cabinet/consultations') : path.startsWith(href));
</script>

<header class="header">
  <Brand variant="cabinet" />
  <nav aria-label={t('cabinet.nav.label')}>
    {#each sections as s (s.href)}
      <a href={s.href} aria-current={isCurrent(s.href) ? 'page' : undefined}>
        {t(s.label)}
        {#if s.badge && pendingPayments > 0}<span class="badge">{pendingPayments}</span>{/if}
      </a>
    {/each}
  </nav>
  <div class="spacer"></div>
  <div class="who"><Avatar {initials} /><span>{lawyerName}</span></div>
  <form method="POST" action="/cabinet/logout">
    <button type="submit" class="logout"><Icon name="logout" size={18} />{t('nav.logout')}</button>
  </form>
  <LanguageSwitch />
</header>

<style>
  .header {
    display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); padding: 14px var(--space-5);
    background: var(--surface); border-bottom: 1px solid var(--line);
  }
  nav { display: flex; gap: var(--space-1); padding: var(--space-1); margin-left: var(--space-3); border-radius: var(--radius-m); background: var(--surface-2); }
  nav a {
    min-height: var(--tap-min); padding: 0 var(--space-4); border-radius: var(--radius-s); display: inline-flex; align-items: center; gap: var(--space-2);
    color: var(--muted); font-size: var(--fs-note); font-weight: 600; text-decoration: none;
  }
  nav a[aria-current='page'] { background: var(--surface); color: var(--text); box-shadow: var(--shadow-pressed); }
  .badge {
    min-width: 24px; height: 24px; padding: 0 6px; border-radius: var(--radius-pill); background: var(--accent); color: var(--on-accent);
    display: inline-flex; align-items: center; justify-content: center; font-size: var(--fs-xs); font-weight: 700;
  }
  .spacer { flex: 1 1 auto; }
  .who { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: var(--fs-note); }
  .logout {
    height: var(--tap-min); padding: 0 14px; border-radius: var(--radius-field); border: 1px solid var(--line);
    background: var(--surface); color: var(--text); font-size: var(--fs-note); font-weight: 500;
    display: inline-flex; align-items: center; gap: var(--space-2); cursor: pointer;
  }
  @media (max-width: 720px) {
    nav { margin-left: 0; order: 10; width: 100%; overflow-x: auto; }
    .who span { display: none; }
  }
</style>
