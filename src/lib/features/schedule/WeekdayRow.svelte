<script>
  // One weekday in the working hours: on/off, its intervals (remove with x) and adding an interval.
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ day: { weekday: number, isOpen: boolean, hours: { starts: string, ends: string }[] }, invalid?: boolean }} */
  let { day = $bindable(), invalid = false } = $props();
  const { t } = useI18n();
  const id = $props.id();
  let adding = $state(false);
  let starts = $state('10:00');
  let ends = $state('13:00');
  const name = $derived(t(`weekday.long.${day.weekday}`));

  function add() {
    if (!starts || !ends || ends <= starts) return;
    day.hours = [...day.hours, { starts, ends }].sort((a, b) => a.starts.localeCompare(b.starts));
    adding = false;
  }
  const remove = (i) => { day.hours = day.hours.filter((_, j) => j !== i); };
</script>

<div class="row" class:invalid>
  <label class="day" for={id}>
    <input {id} type="checkbox" bind:checked={day.isOpen} aria-label={t(day.isOpen ? 'schedule.dayOn' : 'schedule.dayOff', { day: name })} />
    <span>{name}</span>
  </label>
  {#if day.isOpen}
    <div class="hours">
      {#each day.hours as h, i (h.starts + h.ends)}
        <span class="chip">
          {h.starts}–{h.ends}
          <button type="button" class="x" aria-label={t('schedule.removeInterval', { range: `${h.starts}–${h.ends}` })} onclick={() => remove(i)}>
            <Icon name="close" size={14} />
          </button>
        </span>
      {/each}
      {#if adding}
        <span class="adder">
          <label><span class="visually-hidden">{t('schedule.from')}</span><input type="time" bind:value={starts} step="900" /></label>
          <span aria-hidden="true">–</span>
          <label><span class="visually-hidden">{t('schedule.to')}</span><input type="time" bind:value={ends} step="900" /></label>
          <button type="button" class="ok" onclick={add}>{t('schedule.add')}</button>
          <button type="button" class="x" aria-label={t('ui.cancel')} onclick={() => (adding = false)}><Icon name="close" size={14} /></button>
        </span>
      {:else}
        <button type="button" class="more" aria-label={t('schedule.addIntervalFor', { day: name })} onclick={() => (adding = true)}>
          <Icon name="plus" size={14} />{t('schedule.addInterval')}
        </button>
      {/if}
    </div>
  {:else}
    <span class="closed">{t('schedule.closed')}</span>
  {/if}
</div>

<style>
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-4); padding: var(--space-3) 0; border-bottom: 1px solid var(--line); }
  .row:last-child { border-bottom: 0; }
  .invalid .chip, .invalid .adder { border-color: var(--danger); }
  .day { width: 170px; display: inline-flex; align-items: center; gap: 10px; min-height: var(--tap-min); font-weight: 600; cursor: pointer; }
  .day input { width: 20px; height: 20px; accent-color: var(--check-color); }
  .hours { flex: 1 1 300px; display: flex; flex-wrap: wrap; gap: var(--space-2); }
  .chip, .adder, .more {
    min-height: var(--tap-min); box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; padding: 0 6px 0 14px;
    border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--field); font-size: var(--fs-note);
    font-variant-numeric: tabular-nums;
  }
  .more { padding: 0 14px; background: var(--surface); color: var(--text); font-weight: 600; cursor: pointer; }
  .adder { padding: 0 6px 0 10px; }
  .adder input { height: 36px; border: 1px solid var(--line); border-radius: var(--radius-xs); padding: 0 6px; font: inherit; background: var(--surface); }
  .x { width: 36px; height: 36px; border: 0; background: transparent; color: var(--muted); border-radius: var(--radius-xs); display: inline-grid; place-items: center; cursor: pointer; }
  .ok { height: 36px; padding: 0 12px; border: 0; border-radius: var(--radius-xs); background: var(--strong); color: var(--on-strong); font-weight: 600; cursor: pointer; }
  .closed { color: var(--muted); font-size: var(--fs-note); }
  @media (max-width: 600px) { .day { width: 100%; } }
</style>
