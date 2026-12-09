<script>
  // /dev/components: every shared component on one page, in the three palettes of the mockup (spec 5.6).
  import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import ButtonsDemo from './ButtonsDemo.svelte';
  import FormsDemo from './FormsDemo.svelte';
  import FeedbackDemo from './FeedbackDemo.svelte';
  import DataDemo from './DataDemo.svelte';
  import SharedDemo from './SharedDemo.svelte';
  import LayoutDemo from './LayoutDemo.svelte';
  import BlocksDemo from './BlocksDemo.svelte';

  const { t } = useI18n();
  let palette = $state('bk');
  const palettes = ['bk', 'cab', 'room'].map((p) => ({ value: p, label: t(`showcase.palette.${p}`) }));
</script>

<svelte:head>
  <title>{t('showcase.title')}</title>
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="page {palette}" data-theme={palette === 'room' ? 'dark' : 'light'}>
  <header>
    <div>
      <h1>{t('showcase.title')}</h1>
      <p>{t('showcase.lead')}</p>
    </div>
    <SegmentedControl label={t('showcase.palette')} options={palettes} bind:value={palette} />
  </header>
  <ButtonsDemo />
  <FormsDemo />
  <FeedbackDemo />
  <DataDemo />
  <SharedDemo />
  <LayoutDemo />
  <BlocksDemo />
</div>

<style>
  .page { min-height: 100vh; background: var(--bg); color: var(--text); padding: var(--space-6); display: flex; flex-direction: column; gap: var(--space-5); }
  header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: var(--space-4); }
  h1 { margin: 0; font-size: var(--fs-h1-s); }
  p { margin: var(--space-1) 0 0; color: var(--muted); }
  @media (max-width: 480px) { .page { padding: var(--space-3); } }
</style>
