<script>
  // Settings, schedule tab: working hours, booking rules, days off, the client's view and the save button.
  // The whole schedule is edited here and sent as one JSON field; the server and the database check it again.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import BookingRules from '#lib/features/schedule/BookingRules.svelte';
  import DaysOff from '#lib/features/schedule/DaysOff.svelte';
  import SchedulePreview from '#lib/features/schedule/SchedulePreview.svelte';
  import WeekdayRow from '#lib/features/schedule/WeekdayRow.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
  let schedule = $state(structuredClone(data.schedule));
  let busy = $state(false);
  const payload = $derived(JSON.stringify({
    ...schedule,
    rules: { ...schedule?.rules, minHoursBefore: Number(schedule?.rules.minHoursBefore), daysAhead: Number(schedule?.rules.daysAhead) }
  }));
</script>

<svelte:head><title>{t('cabinet.nav.settings')} · {t('settings.tab.schedule')}</title></svelte:head>

{#if !schedule}
  <FormMessage code={data.loadError} context="lawyer" />
{:else}
  <section class="card" aria-labelledby="hours-title">
    <div>
      <h2 id="hours-title">{t('schedule.hours.title')}</h2>
      <p class="lead">{t('schedule.hours.lead')}</p>
    </div>
    <div class="week">
      {#each schedule.weekdays as _, i (schedule.weekdays[i].weekday)}
        <WeekdayRow bind:day={schedule.weekdays[i]} invalid={form?.weekday === schedule.weekdays[i].weekday} />
      {/each}
    </div>
  </section>

  <BookingRules bind:rules={schedule.rules} />
  <DaysOff bind:daysOff={schedule.daysOff} invalid={form?.error === 'schedule.error.dayOff'} />
  <SchedulePreview {schedule} busy={data.busy} />

  <form method="POST" action="?/save" class="save"
    use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false, refreshAll: false }); busy = false; }; }}>
    <input type="hidden" name="schedule" value={payload} />
    {#if form?.saved}<Notice tone="ok">{t('schedule.saved')}</Notice>{/if}
    {#if form?.error}<Notice tone="danger">{t(form.error, form.params)}</Notice>{/if}
    {#if form?.dbError}<FormMessage code={form.dbError} context="lawyer" />{/if}
    <div class="bar">
      <Button variant="strong" size="l" type="submit" disabled={busy}>{t('schedule.save')}</Button>
      <p class="hint">{t('schedule.saveHint')}</p>
    </div>
  </form>
{/if}

<style>
  .card { padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-3); }
  h2 { margin: 0 0 var(--space-1); font-family: var(--font-serif); font-size: var(--fs-h2-s); font-weight: 700; }
  .lead { margin: 0; color: var(--muted); font-size: var(--fs-small); }
  .week { display: flex; flex-direction: column; }
  .save { margin: 0; display: flex; flex-direction: column; gap: var(--space-3); }
  .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-4); }
  .hint { margin: 0; color: var(--muted); font-size: var(--fs-small); flex: 1 1 260px; }
  @media (max-width: 600px) { .card { padding: var(--space-4); } }
</style>
