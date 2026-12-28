<script>
  // Booking rules card: consultation length, break, latest booking time before start, days ahead.
  import business from '#config/business.js';
  import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ rules: { slotMinutes: number, breakMinutes: number, minHoursBefore: number, daysAhead: number } }} */
  let { rules = $bindable() } = $props();
  const { t, tp } = useI18n();
  const c = business.scheduleChoices;
  const lengths = business.durations.map((m) => ({ value: String(m), label: t('consultations.minutes', { count: m }) }));
  const breaks = [0, ...c.breaks].map((m) => ({ value: String(m), label: m ? t('consultations.minutes', { count: m }) : t('schedule.rules.noBreak') }));
  let slot = $state(String(rules.slotMinutes));
  let pause = $state(String(rules.breakMinutes));
  $effect(() => { rules.slotMinutes = Number(slot); rules.breakMinutes = Number(pause); });
  const uid = $props.id();
  const ids = { before: `${uid}-b`, ahead: `${uid}-a` };
</script>

<section class="card" aria-labelledby="rules-title">
  <h2 id="rules-title">{t('schedule.rules.title')}</h2>
  <div class="grid">
    <div class="group">
      <span class="label" aria-hidden="true">{t('schedule.rules.length')}</span>
      <SegmentedControl label={t('schedule.rules.length')} options={lengths} bind:value={slot} variant="outline" stretch />
      <p class="hint">{t('schedule.rules.lengthHint')}</p>
    </div>
    <div class="group">
      <span class="label" aria-hidden="true">{t('schedule.rules.break')}</span>
      <SegmentedControl label={t('schedule.rules.break')} options={breaks} bind:value={pause} variant="outline" stretch />
    </div>
    <div class="group">
      <label class="label" for={ids.before}>{t('schedule.rules.before')}</label>
      <span class="num">
        <input id={ids.before} type="number" inputmode="numeric" min="0" max={c.maxHoursBefore} bind:value={rules.minHoursBefore} />
        {tp('schedule.rules.hours', Number(rules.minHoursBefore) || 0)}
      </span>
    </div>
    <div class="group">
      <label class="label" for={ids.ahead}>{t('schedule.rules.ahead')}</label>
      <span class="num">
        <input id={ids.ahead} type="number" inputmode="numeric" min="1" max={c.maxDaysAhead} bind:value={rules.daysAhead} />
        {tp('schedule.rules.days', Number(rules.daysAhead) || 0)}
      </span>
    </div>
  </div>
</section>

<style>
  .card { padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-4); }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2-s); font-weight: 700; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4) var(--space-5); }
  .group { display: flex; flex-direction: column; gap: var(--space-2); }
  .label { font-size: var(--fs-note); font-weight: 600; }
  .hint { margin: 0; font-size: var(--fs-xs); color: var(--muted); }
  .num { display: inline-flex; align-items: center; gap: var(--space-3); }
  .num input { width: 80px; height: 48px; box-sizing: border-box; padding: 0 14px; border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--field); font: inherit; }
  @media (max-width: 700px) { .card { padding: var(--space-4); } .grid { grid-template-columns: 1fr; } }
</style>
