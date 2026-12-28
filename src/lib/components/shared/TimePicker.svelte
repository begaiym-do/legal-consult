<script>
  // Free times by day; each time is a submit button of the form around it (name="startsAt").
  // Booking: clicking a time signs the agreement. Cabinet "move": clicking a time moves the consultation.
  import { formatDate } from '#lib/logic/format.js';
  import { siteTimeToDate } from '#lib/logic/site-time.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ days: { date: string, weekday: number, slots: { time: string, startsAt: string }[] }[], disabled?: boolean }} */
  let { days, disabled = false } = $props();
  const { t, lang } = useI18n();
  const dateText = (d) => formatDate(siteTimeToDate(d.date, '12:00') ?? new Date(), lang());
</script>

{#if days.length}
  <div class="days">
    {#each days as d (d.date)}
      <div class="day">
        <div class="head"><span class="wd">{t(`weekday.short.${d.weekday}`)}</span><span class="date">{dateText(d)}</span></div>
        <div class="slots">
          {#each d.slots as s (s.startsAt)}
            <button type="submit" name="startsAt" value={s.startsAt} {disabled} aria-label={t('book.time.pick', { day: dateText(d), time: s.time })}>{s.time}</button>
          {/each}
        </div>
      </div>
    {/each}
  </div>
{:else}
  <p class="empty">{t('book.time.empty')}</p>
{/if}

<style>
  .days { display: grid; grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); gap: var(--space-3); }
  .day { display: flex; flex-direction: column; gap: var(--space-2); padding: var(--space-3); border-radius: var(--radius-m); background: var(--field); border: 1px solid var(--line); }
  .head { display: flex; flex-direction: column; }
  .wd { font-size: var(--fs-xs); color: var(--muted); font-weight: 600; text-transform: uppercase; }
  .date { font-weight: 700; }
  .slots { display: flex; flex-direction: column; gap: 6px; }
  button {
    min-height: var(--tap-min); border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--surface);
    color: var(--text); font: inherit; font-weight: 600; font-variant-numeric: tabular-nums; cursor: pointer;
  }
  button:hover:not(:disabled) { border-color: var(--strong); }
  button:disabled { opacity: 0.6; cursor: wait; }
  .empty { margin: 0; color: var(--muted); }
  @media (max-width: 600px) { .days { grid-template-columns: 1fr 1fr; } }
</style>
