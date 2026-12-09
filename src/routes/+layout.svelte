<script>
  // Root layout: global styles, language context, cookie notice. Header and footer come from part layouts.
  import '../styles/tokens.css';
  import '../styles/themes.css';
  import '../styles/base.css';
  import { setI18n } from '#lib/i18n/context.js';
  import CookieNotice from '#lib/components/shared/CookieNotice.svelte';

  let { data, children } = $props();
  setI18n(() => data.lang);
</script>

{@render children()}
<CookieNotice />
