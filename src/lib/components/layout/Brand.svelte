<script>
  // Logo with two lines of text. Client side: site name + tagline, link to the main page.
  // Cabinet: the cabinet title + its subtitle, no link.
  import site from '#config/site.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ variant?: 'site' | 'cabinet', href?: string }} */
  let { variant = 'site', href = variant === 'site' ? '/' : undefined } = $props();
  const { t, lang } = useI18n();

  const title = $derived(variant === 'site' ? (site.name[lang()] ?? site.name.ru) : t('cabinet.title'));
  const sub = $derived(variant === 'site' ? (site.tagline[lang()] ?? site.tagline.ru) : t('cabinet.subtitle'));
</script>

<svelte:element this={href ? 'a' : 'div'} {href} class="brand {variant}">
  <img src="/logo.png" alt={t('site.logoAlt')} width="56" height="56" />
  <span class="names">
    <span class="name">{title}</span>
    <span class="sub">{sub}</span>
  </span>
</svelte:element>

<style>
  .brand { display: flex; align-items: center; gap: 14px; text-decoration: none; color: var(--text); }
  img { display: block; flex-shrink: 0; width: 56px; height: 56px; border-radius: 50%; background: var(--logo-bg); }
  .names { display: flex; flex-direction: column; line-height: 1.2; }
  .name { font-family: var(--font-serif); font-weight: 700; font-size: var(--fs-lead-s); }
  .cabinet .name { font-size: var(--fs-name); }
  .sub { font-size: var(--fs-xs); color: var(--muted); }
  @media (max-width: 480px) {
    img { width: 44px; height: 44px; }
  }
</style>
