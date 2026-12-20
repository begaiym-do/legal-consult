<script>
  // Client-side header. variant 'full' (Home): menu and log in; 'minimal' (login, signup, booking): link to the main page only.
  import { useI18n } from '#lib/i18n/context.js';
  import Brand from './Brand.svelte';
  import SiteMenu from './SiteMenu.svelte';
  import LanguageSwitch from './LanguageSwitch.svelte';
  import Button from '../ui/Button.svelte';
  import Icon from '../ui/Icon.svelte';

  /**
   * @type {{ pages?: Array<{ title: string, href: string, order: number }>, variant?: 'full' | 'minimal', signedIn?: boolean }}
   *   signedIn: the client is in their cabinet — «My cabinet» instead of «Log in»
   */
  let { pages = [], variant = 'full', signedIn = false } = $props();
  const { t } = useI18n();
</script>

<header class="header">
  <div class="brand"><Brand /></div>
  {#if variant === 'full'}
    <SiteMenu {pages} />
  {:else}
    <a class="home" href="/"><Icon name="back" size={18} />{t('error.toHome')}</a>
  {/if}
  <LanguageSwitch />
  {#if variant === 'full'}
    {#if signedIn}
      <Button variant="outline" href="/account">{t('account.title')}</Button>
    {:else}
      <Button variant="outline" href="/login" icon="login">{t('nav.login')}</Button>
    {/if}
  {/if}
</header>

<style>
  .header {
    display: flex; flex-wrap: wrap; align-items: center; gap: 14px; padding: var(--space-3) var(--space-5);
    background: var(--surface); border-bottom: 1px solid var(--line);
  }
  .brand { flex: 1 1 auto; }
  .home {
    min-height: var(--tap-min); display: inline-flex; align-items: center; gap: 6px; padding: 0 var(--space-2);
    font-size: var(--fs-note); font-weight: 600; text-decoration: none;
  }
  @media (max-width: 480px) {
    .header { padding: var(--space-3) var(--space-4); gap: var(--space-2); }
  }
</style>
