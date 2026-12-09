<script>
  // Footer: site name, links from config/site.js and simple pages with «footer: true».
  import site from '#config/site.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ pages?: Array<{ title: string, href: string }> }} */
  let { pages = [] } = $props();
  const { t, lang } = useI18n();

  const links = $derived([...site.footer.map((l) => ({ title: t(l.label), href: l.href })), ...pages]);
</script>

<footer class="footer">
  <span>{site.name[lang()] ?? site.name.ru} · {site.tagline[lang()] ?? site.tagline.ru}</span>
  <nav aria-label={t('legal.documents')}>
    {#each links as link (link.href)}
      <a href={link.href}>{link.title}</a>
    {/each}
  </nav>
</footer>

<style>
  .footer {
    display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-3) var(--space-5);
    padding: 18px var(--space-6); background: var(--surface); border-top: 1px solid var(--line);
    font-size: var(--fs-small); color: var(--muted);
  }
  nav { display: flex; flex-wrap: wrap; gap: 20px; }
</style>
