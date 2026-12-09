<script>
  import ContentPage from '#lib/features/pages/ContentPage.svelte';
  let { data } = $props();
</script>

<svelte:head>
  <title>{data.title}</title>
  <meta name="description" content={data.description} />
</svelte:head>

<ContentPage parts={data.parts} fallback={data.fallback} cta={data.cta} />
