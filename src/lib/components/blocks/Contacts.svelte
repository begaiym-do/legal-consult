<script>
  // WhatsApp and e-mail from config/site.js. Shows nothing while both are empty (the owner has not filled them in).
  import site from '#config/site.js';
  import { useI18n } from '#lib/i18n/context.js';
  import Icon from '../ui/Icon.svelte';

  const { t } = useI18n();
  const whatsappHref = site.whatsapp ? `https://wa.me/${site.whatsapp.replace(/\D/g, '')}` : '';
</script>

{#if site.whatsapp || site.email}
  <ul class="contacts" aria-label={t('contacts.title')}>
    {#if site.whatsapp}
      <li><Icon name="message" size={18} /><span>{t('contacts.whatsapp')}</span><a href={whatsappHref} rel="noopener">{site.whatsapp}</a></li>
    {/if}
    {#if site.email}
      <li><Icon name="message" size={18} /><span>{t('contacts.email')}</span><a href="mailto:{site.email}">{site.email}</a></li>
    {/if}
  </ul>
{/if}

<style>
  .contacts { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-2); }
  li { display: flex; align-items: center; gap: var(--space-2); min-height: var(--tap-min); flex-wrap: wrap; }
  span { color: var(--muted); }
  a { font-weight: 600; }
</style>
