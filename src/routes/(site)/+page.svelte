<script>
  // Home page (screen Home): hero with the two main actions, price, room-code hint, illustration, how it works.
  import BookButton from '#lib/components/blocks/BookButton.svelte';
  import PriceLine from '#lib/components/blocks/PriceLine.svelte';
  import RoomCodeHint from '#lib/components/blocks/RoomCodeHint.svelte';
  import HowItWorks from '#lib/components/blocks/HowItWorks.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('home.title')}</title></svelte:head>

<div class="home">
  <section class="hero" aria-labelledby="home-title">
    <div class="text">
      <h1 id="home-title">{t('home.title')}</h1>
      <p class="lead">{t('home.lead')}</p>
      <div class="actions">
        <BookButton />
        <Button variant="outline" size="l" href={data.signedIn ? '/account' : '/login'}>{t('home.login')}</Button>
      </div>
      <PriceLine />
      <RoomCodeHint />
    </div>
    <img src="/illustration-scales.jpg" alt="" width="1600" height="1067" />
  </section>

  <HowItWorks id="how" />
</div>

<style>
  .home {
    max-width: var(--content-max); margin: 0 auto; box-sizing: border-box;
    padding: var(--space-7) var(--space-6) var(--space-6); display: flex; flex-direction: column; gap: var(--section-gap);
  }
  .hero { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-7); }
  .text { flex: 1 1 520px; min-width: 0; display: flex; flex-direction: column; gap: var(--card-gap); }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h1); line-height: 1.08; font-weight: 700; }
  .lead { margin: 0; font-size: var(--fs-lead); line-height: 1.5; color: var(--muted); max-width: 560px; }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-3); }
  img {
    flex: 1 1 420px; min-width: 0; max-width: 560px; height: auto; display: block;
    border-radius: var(--radius-xl); border: 1px solid var(--line);
  }
  @media (max-width: 600px) {
    .home { padding: var(--space-5) var(--space-4); gap: var(--space-7); }
    h1 { font-size: var(--fs-h1-s); }
    .text { flex-basis: 100%; }
    img { flex-basis: 100%; }
  }
</style>
