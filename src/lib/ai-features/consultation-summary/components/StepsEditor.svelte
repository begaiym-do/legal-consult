<script>
  // Sketch C: 'Steps and dates' as compact rows — the step and its date; under it a note and, without a date,
  // the date in words. An empty date shows 'date: fill in' as in the mockup. Every field has a label for screen
  // readers. The form sends step_title, step_note, step_due, step_when in order.
  import Button from '#lib/components/ui/Button.svelte';
  import { MAX_STEPS } from '#lib/logic/summary.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ steps: Array<{ key: number, title: string, note: string, due: string, when: string }>, disabled?: boolean }} */
  let { steps = $bindable(), disabled = false } = $props();
  const { t } = useI18n();
  let next = 1000;
</script>

<div class="steps">
  <h3>{t('summary.steps.title')}</h3>
  <ol>
    {#each steps as step, i (step.key)}
      <li>
        <span class="n" aria-hidden="true">{i + 1}</span>
        <div class="fields">
          <div class="row">
            <input class="f title" name="step_title" bind:value={step.title} maxlength="160" aria-label={t('summary.steps.step', { n: i + 1 })} {disabled} />
            <input class="f date" type="date" name="step_due" bind:value={step.due} aria-label={t('summary.steps.date')} {disabled} />
          </div>
          <div class="row small">
            <input class="f" name="step_note" bind:value={step.note} maxlength="300" aria-label={t('summary.steps.note')} placeholder={t('summary.steps.note')} {disabled} />
            {#if step.due}
              <input type="hidden" name="step_when" value="" />
            {:else}
              <input class="f when" name="step_when" bind:value={step.when} maxlength="40" aria-label={t('summary.steps.when')} placeholder={t('summary.steps.whenPlaceholder')} {disabled} />
            {/if}
          </div>
          {#if !step.due && !step.when}<span class="nodate">{t('summary.steps.noDate')}</span>{/if}
        </div>
        {#if !disabled}
          <Button variant="ghost" icon="trash" label={t('summary.steps.remove', { n: i + 1 })} onclick={() => (steps = steps.filter((s) => s.key !== step.key))} />
        {/if}
      </li>
    {/each}
  </ol>
  {#if !disabled && steps.length < MAX_STEPS}
    <div><Button variant="outline" icon="plus" onclick={() => (steps = [...steps, { key: next++, title: '', note: '', due: '', when: '' }])}>{t('summary.steps.add')}</Button></div>
  {/if}
</div>

<style>
  .steps { display: flex; flex-direction: column; gap: var(--space-2); }
  h3 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-note); font-weight: 700; }
  ol { margin: 0; padding: 0; list-style: none; }
  li { display: flex; gap: var(--space-3); align-items: flex-start; padding: var(--space-3) 0; border-top: 1px solid var(--line); }
  .n { width: 26px; height: 26px; margin-top: 9px; border-radius: 50%; background: var(--primary); color: var(--on-primary); font-size: var(--fs-xs); font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .fields { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
  .row { width: 100%; display: flex; gap: var(--space-2); flex-wrap: wrap; }
  .f { flex: 1 1 160px; min-width: 0; min-height: var(--tap-min); box-sizing: border-box; padding: 0 12px; border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--field); color: var(--text); font: inherit; }
  .f:focus-visible { outline: 2px solid var(--primary); outline-offset: 1px; }
  .f:disabled { background: var(--bg); }
  .title { flex-basis: 240px; }
  .date { flex: 0 0 170px; }
  .small .f { font-size: var(--fs-small); min-height: 40px; }
  .nodate { padding: 2px 10px; border-radius: var(--radius-pill); background: var(--warn-bg); color: var(--warn-text); font-size: var(--fs-xs); font-weight: 600; }
  @media (max-width: 480px) { .date { flex: 1 1 100%; } }
</style>
