<script>
  // Settings -> AI, 'Monthly AI budget' (approved sketch): one sum for all features, this month's spend.
  // 0 = AI is not called. When the month's money is spent the AI is silent until the 1st; the site works without it.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import { spentShare } from '#lib/logic/ai-settings.js';
  import { localeFor } from '#lib/logic/format.js';
  import business from '#config/business.js';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatUsd } from './money.js';

  /** @type {{ budgetUsd: number, spentUsd: number, form?: any }} */
  let { budgetUsd, spentUsd, form = null } = $props();
  const { t, lang } = useI18n();
  const id = $props.id();
  let busy = $state(false);
  const month = $derived.by(() => {
    const m = new Intl.DateTimeFormat(localeFor(lang()), { month: 'long', timeZone: business.timeZone }).format(new Date());
    return m.charAt(0).toUpperCase() + m.slice(1);
  });
  const share = $derived(spentShare(spentUsd, budgetUsd));
</script>

<form class="card" method="POST" action="?/budget" aria-labelledby="{id}-title" use:enhance={() => {
  busy = true;
  return async ({ update }) => { await update({ reset: false }); busy = false; };
}}>
  <h2 id="{id}-title">{t('aiSettings.budget.title')}</h2>
  <div class="line">
    <label for="{id}-budget">{t('aiSettings.budget.label')}</label>
    <span class="num">
      <input id="{id}-budget" name="budget" inputmode="decimal" autocomplete="off" maxlength="9" value={String(budgetUsd).replace('.', ',')}
        aria-invalid={form?.budgetError ? 'true' : undefined} />
      {t('aiSettings.budget.unit')}
    </span>
  </div>
  <div class="bar" class:full={share >= 1} role="img" aria-label={t('aiSettings.budget.spent', { month, spent: formatUsd(spentUsd, lang()), budget: formatUsd(budgetUsd, lang()) })}>
    <i style="width: {share * 100}%"></i>
  </div>
  <p class="small">{t('aiSettings.budget.spent', { month, spent: formatUsd(spentUsd, lang()), budget: formatUsd(budgetUsd, lang()) })}</p>
  <p class="note">{t('aiSettings.budget.note')}</p>
  {#if form?.budgetSaved}<Notice tone="ok">{t('aiSettings.saved')}</Notice>{/if}
  {#if form?.budgetError}<Notice tone="danger">{t(form.budgetError)}</Notice>{/if}
  <div><Button variant="strong" type="submit" disabled={busy}>{t('ui.save')}</Button></div>
</form>

<style>
  .card { padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-3); }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2-s); font-weight: 700; }
  .line { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }
  label { font-weight: 600; }
  .num { display: inline-flex; align-items: center; gap: var(--space-2); }
  .num input { width: 100px; height: 48px; box-sizing: border-box; padding: 0 14px; border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--field); font: inherit; font-weight: 600; text-align: right; }
  .num input[aria-invalid='true'] { border: 2px solid var(--danger); }
  .bar { height: 10px; border-radius: var(--radius-pill); background: var(--surface-2); overflow: hidden; }
  .bar i { display: block; height: 100%; border-radius: var(--radius-pill); background: var(--ai); }
  .bar.full i { background: var(--danger); }
  .small { margin: 0; font-size: var(--fs-note); color: var(--muted); }
  .note { margin: 0; padding: 10px 12px; border-radius: var(--radius-m); background: var(--surface-2); font-size: var(--fs-note); color: var(--muted); }
  @media (max-width: 600px) { .card { padding: var(--space-4); } }
</style>
