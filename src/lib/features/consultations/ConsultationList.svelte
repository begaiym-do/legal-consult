<script>
  // Upcoming and past consultations; the empty cabinet shows the scales picture.
  import EmptyState from '#lib/components/ui/EmptyState.svelte';
  import ConsultationCard from './ConsultationCard.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ upcoming: any[], past: any[], origin: string, pastExtra?: import('svelte').Snippet<[any]>, upcomingExtra?: import('svelte').Snippet<[any]> }} */
  let { upcoming, past, origin, pastExtra, upcomingExtra } = $props();
  const { t } = useI18n();
</script>

<div class="lists">
  <section aria-labelledby="up-title">
    <div class="title"><h2 id="up-title">{t('consultations.upcoming')}</h2>{#if upcoming.length}<span class="count">{upcoming.length}</span>{/if}</div>
    {#if upcoming.length}
      <div class="items">{#each upcoming as item (item.id)}<ConsultationCard {item} {origin} extra={upcomingExtra} />{/each}</div>
    {:else}
      <EmptyState title={t('consultations.empty.title')} text={t('consultations.empty.text')} />
    {/if}
  </section>
  {#if past.length}
    <section aria-labelledby="past-title">
      <h3 id="past-title">{t('consultations.past')}</h3>
      <div class="items">{#each past as item (item.id)}<ConsultationCard {item} {origin} past extra={pastExtra} />{/each}</div>
    </section>
  {/if}
</div>

<style>
  .lists { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
  section { display: flex; flex-direction: column; gap: 14px; }
  section + section { gap: var(--space-2); margin-top: var(--space-2); }
  .title { display: flex; align-items: baseline; gap: 10px; }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2-s); font-weight: 700; }
  .count { font-size: var(--fs-note); color: var(--muted); }
  h3 { margin: 0; font-size: var(--fs-small); font-weight: 600; color: var(--muted); letter-spacing: 0.05em; text-transform: uppercase; }
  .items { display: flex; flex-direction: column; gap: var(--space-3); }
</style>
