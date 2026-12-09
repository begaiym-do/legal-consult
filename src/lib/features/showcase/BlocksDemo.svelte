<script>
  // Blocks a simple page can insert with [[block:name]] — every block from the registry, under its name.
  import HowItWorks from '#lib/components/blocks/HowItWorks.svelte';
  import PriceLine from '#lib/components/blocks/PriceLine.svelte';
  import BookButton from '#lib/components/blocks/BookButton.svelte';
  import RoomCodeHint from '#lib/components/blocks/RoomCodeHint.svelte';
  import Contacts from '#lib/components/blocks/Contacts.svelte';
  import site from '#config/site.js';
  import { useI18n } from '#lib/i18n/context.js';
  import Section from './Section.svelte';

  const { t } = useI18n();
  const examples = [
    { name: 'how-it-works', component: HowItWorks },
    { name: 'price', component: PriceLine },
    { name: 'book-button', component: BookButton },
    { name: 'room-code-hint', component: RoomCodeHint },
    { name: 'contacts', component: Contacts }
  ];
</script>

<Section id="blocks" title={t('showcase.section.blocks')}>
  {#each examples as ex (ex.name)}
    <div class="block">
      <code>[[block:{ex.name}]]</code>
      <ex.component />
      {#if ex.name === 'contacts' && !site.whatsapp && !site.email}<p class="empty">{t('showcase.contactsEmpty')}</p>{/if}
    </div>
  {/each}
</Section>

<style>
  .block { display: flex; flex-direction: column; gap: var(--space-2); }
  .empty { margin: 0; font-size: var(--fs-small); color: var(--muted); }
  code { font-size: var(--fs-xs); color: var(--muted); }
</style>
