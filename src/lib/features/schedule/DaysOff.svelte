<script>
  // Days off and holidays: list of days or periods with a name; add and remove. Dates are Bishkek dates.
  import Button from '#lib/components/ui/Button.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import { formatDate } from '#lib/logic/format.js';
  import { siteTimeToDate } from '#lib/logic/site-time.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ daysOff: { starts: string, ends: string, title: string }[], invalid?: boolean }} */
  let { daysOff = $bindable(), invalid = false } = $props();
  const { t, lang } = useI18n();
  let adding = $state(false);
  let starts = $state('');
  let ends = $state('');
  let title = $state('');
  const day = (d) => { const at = siteTimeToDate(d, '12:00'); return at ? formatDate(at, lang()) : d; };
  const range = (d) => (d.starts === d.ends ? day(d.starts) : `${day(d.starts)} — ${day(d.ends)}`);

  function add() {
    if (!starts) return;
    const last = ends && ends >= starts ? ends : starts;
    daysOff = [...daysOff, { starts, ends: last, title: title.trim() }].sort((a, b) => a.starts.localeCompare(b.starts));
    adding = false; starts = ''; ends = ''; title = '';
  }
</script>

<section class="card" aria-labelledby="off-title">
  <div>
    <h2 id="off-title">{t('schedule.off.title')}</h2>
    <p class="lead">{t('schedule.off.lead')}</p>
  </div>
  {#if daysOff.length}
    <ul class:invalid>
      {#each daysOff as d, i (d.starts + d.ends + i)}
        <li>
          <span class="text"><span class="range">{range(d)}</span>{#if d.title}<span class="name">{d.title}</span>{/if}</span>
          <Button variant="secondary" size="s" onclick={() => (daysOff = daysOff.filter((_, j) => j !== i))}>{t('schedule.off.remove')}</Button>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="lead">{t('schedule.off.empty')}</p>
  {/if}
  {#if adding}
    <div class="adder">
      <TextField label={t('schedule.off.starts')} type="date" bind:value={starts} />
      <TextField label={t('schedule.off.ends')} type="date" bind:value={ends} />
      <TextField label={t('schedule.off.name')} placeholder={t('schedule.off.namePlaceholder')} maxlength="80" bind:value={title} />
      <div class="buttons">
        <Button variant="strong" onclick={add} disabled={!starts}>{t('schedule.add')}</Button>
        <Button variant="ghost" onclick={() => (adding = false)}>{t('ui.cancel')}</Button>
      </div>
    </div>
  {:else}
    <div><Button variant="outline" icon="plus" onclick={() => (adding = true)}>{t('schedule.off.add')}</Button></div>
  {/if}
</section>

<style>
  .card { padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-4); }
  h2 { margin: 0 0 var(--space-1); font-family: var(--font-serif); font-size: var(--fs-h2-s); font-weight: 700; }
  .lead { margin: 0; color: var(--muted); font-size: var(--fs-small); }
  ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: var(--space-2); }
  li { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-radius: var(--radius-m); border: 1px solid var(--line); background: var(--field); }
  .invalid li { border-color: var(--danger); }
  .text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .range { font-weight: 600; }
  .name { font-size: var(--fs-small); color: var(--muted); overflow-wrap: anywhere; }
  .adder { display: grid; grid-template-columns: 1fr 1fr 2fr; gap: var(--space-3); align-items: end; padding: var(--space-4); border-radius: var(--radius-m); background: var(--surface-2); }
  .buttons { grid-column: 1 / -1; display: flex; gap: var(--space-2); }
  @media (max-width: 700px) { .card { padding: var(--space-4); } .adder { grid-template-columns: 1fr; } }
</style>
