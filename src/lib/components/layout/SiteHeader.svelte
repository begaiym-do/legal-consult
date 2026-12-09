<script>
  // Client-side header (Home screen): logo, menu, RU / KY switch, «Log in».
  import site from '#config/site.js';
  import { useI18n } from '#lib/i18n/context.js';
  import SiteMenu from './SiteMenu.svelte';
  import LanguageSwitch from './LanguageSwitch.svelte';

  /** @type {{ pages?: Array<{ title: string, href: string, order: number }> }} */
  let { pages = [] } = $props();
  const { t, lang } = useI18n();
</script>

<header class="header">
  <a class="brand" href="/">
    <img src="/logo.png" alt={t('site.logoAlt')} width="56" height="56" />
    <span class="names">
      <span class="name">{site.name[lang()] ?? site.name.ru}</span>
      <span class="tagline">{site.tagline[lang()] ?? site.tagline.ru}</span>
    </span>
  </a>
  <SiteMenu {pages} />
  <LanguageSwitch />
  <a class="login" href="/login">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" /></svg>
    {t('nav.login')}
  </a>
</header>

<style>
  .header {
    display: flex; flex-wrap: wrap; align-items: center; gap: 14px; padding: var(--space-3) var(--space-5);
    background: var(--surface); border-bottom: 1px solid var(--line);
  }
  .brand { display: flex; align-items: center; gap: 14px; flex: 1 1 auto; text-decoration: none; color: var(--text); }
  .brand img { display: block; flex-shrink: 0; width: 56px; height: 56px; }
  .names { display: flex; flex-direction: column; line-height: 1.2; }
  .name { font-family: var(--font-serif); font-weight: 700; font-size: 17px; }
  .tagline { font-size: 13px; color: var(--muted); }
  .login {
    min-height: 48px; display: inline-flex; align-items: center; gap: var(--space-2); padding: 0 18px;
    border-radius: var(--radius-m); border: 1.5px solid var(--primary); color: var(--primary);
    font-size: var(--fs-note); font-weight: 600; text-decoration: none;
  }
</style>
