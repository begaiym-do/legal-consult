<script>
  // Preview of the nearest days as the client sees them; taken times are crossed out.
  // taken times are crossed out. Works on the unsaved schedule, so the lawyer sees the change at once.
  import { availableSlots } from '#lib/logic/available-slots.js';
  import { formatDate } from '#lib/logic/format.js';
  import { siteTimeToDate } from '#lib/logic/site-time.js';
  import { useI18n } from '#lib/i18n/context.js';

  const DAYS = 3;
  /** @type {{ schedule: any, busy: { startsAt: string, blockedUntil: string }[] }} */
  let { schedule, busy } = $props();
  const { t, lang } = useI18n();
  const days = $derived(
    availableSlots({ weekdays: schedule.weekdays, daysOff: schedule.daysOff, rules: normalized(schedule.rules), busy, includeTaken: true }).slice(0, DAYS)
  );
  function normalized(r) {
    return { ...r, minHoursBefore: Number(r.minHoursBefore) || 0, daysAhead: Math.max(1, Number(r.daysAhead) || 1) };
  }
  const label = (d) => `${t(`weekday.short.${d.weekday}`)}, ${formatDate(siteTimeToDate(d.date, '12:00') ?? new Date(), lang())}`;
  const lead = $derived(schedule.rules.breakMinutes
    ? t('schedule.preview.lead', { length: schedule.rules.slotMinutes, pause: schedule.rules.breakMinutes })
    : t('schedule.preview.leadNoBreak', { length: schedule.rules.slotMinutes }));
</script>

<section class="card" aria-labelledby="preview-title">
  <div>
    <h2 id="preview-title">{t('schedule.preview.title')}</h2>
    <p class="lead">{lead}</p>
  </div>
  {#if days.length}
    <div class="days">
      {#each days as d (d.date)}
        <div class="day">
          <span class="date">{label(d)}</span>
          <ul>
            {#each d.slots as s (s.startsAt)}
              <li class:taken={s.taken} aria-label={s.taken ? t('schedule.preview.taken', { time: s.time }) : undefined}>{s.time}</li>
            {/each}
          </ul>
        </div>
      {/each}
    </div>
  {:else}
    <p class="lead">{t('schedule.preview.empty')}</p>
  {/if}
</section>

<style>
  .card { padding: var(--space-5); border-radius: var(--radius-xl); background: var(--peach); border: 1px solid var(--peach-line); display: flex; flex-direction: column; gap: var(--space-4); }
  h2 { margin: 0 0 var(--space-1); font-family: var(--font-serif); font-size: var(--fs-h2-s); font-weight: 700; }
  .lead { margin: 0; color: var(--muted); font-size: var(--fs-small); }
  .days { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-3); }
  .day { padding: var(--space-3) var(--space-4); border-radius: var(--radius-m); background: var(--surface); display: flex; flex-direction: column; gap: var(--space-2); }
  .date { font-weight: 600; font-size: var(--fs-small); }
  ul { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px; }
  li { padding: 6px 10px; border-radius: var(--radius-xs); border: 1px solid var(--line); font-size: var(--fs-small); font-variant-numeric: tabular-nums; }
  .taken { color: var(--muted); text-decoration: line-through; border-color: transparent; }
  @media (max-width: 700px) { .card { padding: var(--space-4); } .days { grid-template-columns: 1fr; } }
</style>
