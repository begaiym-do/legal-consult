<script>
  // Header menu: items from config/site.js and simple pages with «menu: true».
  import site from '#config/site.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ pages?: Array<{ title: string, href: string, order: number }> }} */
  let { pages = [] } = $props();
  const { t } = useI18n();

  const items = $derived(
    [
      ...site.menu.map((item) => ({ title: t(item.label), href: item.href, order: item.order ?? 100 })),
      ...pages
    ].sort((a, b) => a.order - b.order)
  );
</script>

<nav aria-label={t('nav.main')}>
  {#each items as item (item.href)}
    <a href={item.href}>{item.title}</a>
  {/each}
</nav>

<style>
  nav { display: flex; flex-wrap: wrap; gap: var(--space-1); }
  a {
    min-height: var(--tap-min); display: inline-flex; align-items: center; padding: 0 10px;
    font-size: var(--fs-note); font-weight: 600; text-decoration: none;
  }
</style>
