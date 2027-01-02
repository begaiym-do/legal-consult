<script>
  // Greeting with the first name and how many consultations today and this week.
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ firstName: string, today: number, week: number, total: number, extra?: import('svelte').Snippet }} extra: stage 12, 'Assistant' */
  let { firstName, today, week, total, extra } = $props();
  const { t, tp } = useI18n();
  const summary = $derived(
    !total ? t('consultations.summaryEmpty')
      : !week && !today ? t('consultations.summaryNoneWeek')
      : today ? t('consultations.summary', { today: tp('consultations.count', today), week: tp('consultations.count', week) })
        : t('consultations.summaryNoneToday', { week: tp('consultations.count', week) })
  );
</script>

<header class="greeting">
  <div class="text">
    <h1>{t('consultations.hello', { name: firstName })}</h1>
    <p>{summary}</p>
  </div>
  {@render extra?.()}
</header>

<style>
  .greeting { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); padding: 20px var(--space-6); border-radius: var(--radius-xl); background: var(--peach); border: 1px solid var(--peach-line); }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2); line-height: 1.2; font-weight: 700; }
  p { margin: 6px 0 0; font-size: var(--fs-lead-s); }
  @media (max-width: 600px) { .greeting { padding: var(--space-4) 20px; } h1 { font-size: var(--fs-h2-s); } }
</style>
