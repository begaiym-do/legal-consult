<script>
  // Sketch A: a past consultation in the cabinet list gets the summary status and the 'Results' button.
  import Button from '#lib/components/ui/Button.svelte';
  import Chip from '#lib/components/ui/Chip.svelte';
  import { formatShortDate } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ item: { id: string }, data: Promise<Record<string, { state: string, sentAt?: string | null }> | null> }} */
  let { item, data } = $props();
  const { t, lang } = useI18n();
</script>

{#await data then all}
  {#if all}
    {@const s = all[item.id] ?? { state: 'none' }}
    {#if s.state === 'sent'}
      <Chip>{t('summary.card.sent', { date: s.sentAt ? formatShortDate(new Date(s.sentAt), lang()) : '' })}</Chip>
    {:else if s.state !== 'none'}
      <Chip tone={s.state === 'failed' ? 'warn' : 'ai'}>{t(`summary.card.${s.state}`)}</Chip>
    {/if}
    <Button variant={s.state === 'review' ? 'strong' : 'outline'} href="/cabinet/consultations/{item.id}/summary">{t('summary.card.open')}</Button>
  {/if}
{/await}
