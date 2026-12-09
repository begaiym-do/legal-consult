<script>
  // Headers, menu, footer, language switch, two-column layout and side tabs.
  import SiteHeader from '#lib/components/layout/SiteHeader.svelte';
  import SiteMenu from '#lib/components/layout/SiteMenu.svelte';
  import SiteFooter from '#lib/components/layout/SiteFooter.svelte';
  import CabinetHeader from '#lib/components/layout/CabinetHeader.svelte';
  import LanguageSwitch from '#lib/components/layout/LanguageSwitch.svelte';
  import Brand from '#lib/components/layout/Brand.svelte';
  import SplitScreen from '#lib/components/layout/SplitScreen.svelte';
  import SideTabs from '#lib/components/layout/SideTabs.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import Section from './Section.svelte';

  const { t } = useI18n();
  const tabs = [
    { id: 'law', label: t('showcase.tab.law') },
    { id: 'transcript', label: t('showcase.tab.transcript') },
    { id: 'ai', label: t('showcase.tab.ai'), icon: 'sparkle', ai: true }
  ];
</script>

<Section id="layout" title={t('showcase.section.layout')}>
  <div class="frame"><SiteHeader /></div>
  <div class="frame"><SiteHeader variant="minimal" /></div>
  <div class="frame cab"><CabinetHeader lawyerName={t('showcase.lawyer')} initials={t('showcase.initials')} pendingPayments={3} current="/cabinet" /></div>
  <div class="demo-row"><Brand /><Brand variant="cabinet" /><SiteMenu /><LanguageSwitch /></div>
  <SplitScreen asideLabel={t('showcase.aside')}>
    {#snippet main()}<div class="box">{t('showcase.main')}</div>{/snippet}
    {#snippet aside()}
      <SideTabs {tabs} label={t('showcase.tabs')} idPrefix="side-demo">
        {#snippet panel(id)}<p>{t('showcase.tabPanel', { tab: tabs.find((x) => x.id === id)?.label ?? '' })}</p>{/snippet}
      </SideTabs>
    {/snippet}
  </SplitScreen>
  <div class="frame"><SiteFooter /></div>
</Section>

<style>
  .frame { border: 1px dashed var(--line); border-radius: var(--radius-m); overflow: hidden; }
  .box { min-height: 200px; padding: var(--space-5); border-radius: var(--radius-l); background: var(--surface-2); color: var(--muted); }
</style>
