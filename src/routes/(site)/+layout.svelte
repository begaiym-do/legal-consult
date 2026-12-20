<script>
  // Public site layout: header, page, footer. Pages never insert header or footer themselves (spec 5.6).
  import SiteHeader from '#lib/components/layout/SiteHeader.svelte';
  import SiteFooter from '#lib/components/layout/SiteFooter.svelte';

  let { data, children } = $props();
</script>

<div class="site">
  <SiteHeader pages={data.pageLinks.menu} signedIn={data.signedIn} />
  <main>{@render children()}</main>
  <SiteFooter pages={data.pageLinks.footer} />
</div>

<style>
  .site { min-height: 100vh; display: flex; flex-direction: column; }
  main { flex: 1 1 auto; width: 100%; }
</style>
