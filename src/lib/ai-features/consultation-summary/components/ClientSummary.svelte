<script>
  // Left card of AI page 4 (AiSummary): 'In short', steps with dates, 'Download PDF' (the browser's print
  // to PDF, no library), 'Add dates to calendar' (.ics), 'Kyrgyz' for the AI translation.
  import { untrack } from 'svelte';
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import { formatDate } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ summary: any, calendarUrl: string }} */
  let { summary, calendarUrl } = $props();
  const { t, lang } = useI18n();
  let ky = $state(untrack(() => lang() === 'ky' && Boolean(summary.translation)));
  const text = $derived(ky && summary.translation ? summary.translation.summary : summary.summary);
  const steps = $derived(summary.steps.map((s, i) => ky && summary.translation?.steps?.[i] ? { ...s, ...summary.translation.steps[i] } : s));
  const dated = $derived(summary.steps.some((s) => s.due));
  const due = (d) => formatDate(new Date(`${d}T12:00:00Z`), lang());
</script>

<section class="card" aria-labelledby="sum-main">
  <div class="head">
    <AiBadge kind={ky ? 'translated' : summary.byAi ? 'summary' : 'review'} text={summary.byAi || ky ? undefined : t('summary.client.docChecked')} />
    {#if summary.translation}
      <span class="no-print"><Button variant="outline" size="s" pressed={ky} onclick={() => (ky = !ky)}>{t(ky ? 'summary.client.toRu' : 'summary.client.toKy')}</Button></span>
    {/if}
  </div>
  <h2 id="sum-main">{t('summary.main.label')}</h2>
  <p class="main">{text}</p>
  {#if steps.length}
    <h3>{t('summary.client.steps')}</h3>
    <ol>
      {#each steps as s, i}
        <li>
          <span class="n" aria-hidden="true">{i + 1}</span>
          <div class="body"><span class="title">{s.title}</span>{#if s.note}<span class="note">{s.note}</span>{/if}</div>
          <span class="due">{s.due ? t('summary.client.due', { date: due(s.due) }) : s.when || t('summary.client.noDate')}</span>
        </li>
      {/each}
    </ol>
  {/if}
  <div class="actions no-print">
    <Button variant="outline" icon="file" onclick={() => window.print()}>{t('summary.client.pdf')}</Button>
    {#if dated}<Button variant="outline" icon="calendar" href={calendarUrl} download>{t('summary.client.calendar')}</Button>{/if}
  </div>
</section>

<style>
  .card { padding: var(--space-5); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; }
  .head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
  h2 { margin: 0; font-size: var(--fs-h3-l); }
  h3 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-body); font-weight: 700; }
  .main { margin: 0; padding: var(--space-4); border-radius: var(--radius-m); background: var(--surface-2); font-size: var(--fs-lead-s); line-height: 1.55; white-space: pre-wrap; }
  ol { margin: 0; padding: 0; list-style: none; }
  li { display: flex; gap: var(--space-3); align-items: flex-start; padding: var(--space-4) 0; border-top: 1px solid var(--line); }
  .n { width: 30px; height: 30px; border-radius: 50%; background: var(--primary); color: var(--on-primary); font-weight: 700; font-size: var(--fs-small); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .body { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
  .title { font-weight: 600; }
  .note { font-size: var(--fs-small); color: var(--muted); }
  .due { padding: 2px 10px; border-radius: var(--radius-pill); background: var(--warn-bg); color: var(--warn-text); font-size: var(--fs-xs); font-weight: 600; white-space: nowrap; }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  @media (max-width: 480px) { li { display: grid; grid-template-columns: 30px 1fr; column-gap: var(--space-3); row-gap: 6px; } .due { grid-column: 2; justify-self: start; white-space: normal; } }
  @media print { .no-print { display: none !important; } .card { border: 0; padding: 0; } }
</style>
