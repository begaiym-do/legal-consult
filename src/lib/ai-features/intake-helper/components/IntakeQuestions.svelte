<script>
  // Up to three questions from the helper: a choice or a short answer. Only the lawyer sees the answers.
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ questions: { text: string, options: string[] }[], answers: string[] }} */
  let { questions, answers = $bindable() } = $props();
  const { t } = useI18n();
  const uid = $props.id();
</script>

<section class="questions" aria-labelledby="{uid}-t">
  <h3 id="{uid}-t">{t('intake.questions')}</h3>
  <p class="lead">{t('intake.questionsLead')}</p>
  <ol>
    {#each questions as q, i (i)}
      <li>
        <span class="q" id="{uid}-{i}">{q.text}</span>
        {#if q.options.length}
          <div class="options" role="radiogroup" aria-labelledby="{uid}-{i}">
            {#each q.options as o (o)}
              <button type="button" role="radio" aria-checked={answers[i] === o} class:on={answers[i] === o}
                onclick={() => (answers[i] = answers[i] === o ? '' : o)}>{o}</button>
            {/each}
          </div>
        {:else}
          <input aria-labelledby="{uid}-{i}" placeholder={t('intake.answer')} maxlength="200" bind:value={answers[i]} />
        {/if}
      </li>
    {/each}
  </ol>
</section>

<style>
  .questions { display: flex; flex-direction: column; gap: var(--space-2); padding: var(--space-4); border-radius: var(--radius-m); background: var(--ai-soft); border: 1px solid var(--ai-line); }
  h3 { margin: 0; font-size: var(--fs-body); }
  .lead { margin: 0; font-size: var(--fs-small); color: var(--muted); }
  ol { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: var(--space-3); }
  .q { display: block; font-weight: 600; margin-bottom: 6px; }
  .options { display: flex; flex-wrap: wrap; gap: 6px; }
  button { min-height: var(--tap-min); padding: 0 14px; border-radius: var(--radius-pill); border: 1px solid var(--line); background: var(--surface); color: var(--text); font: inherit; cursor: pointer; }
  button.on { border-color: var(--ai); background: var(--surface); box-shadow: inset 0 0 0 1px var(--ai); font-weight: 600; }
  input { width: 100%; box-sizing: border-box; min-height: var(--tap-min); padding: 0 12px; border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--surface); font: inherit; }
</style>
