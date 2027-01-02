<script>
  // Settings -> AI (stage 13, approved sketch): the features on the left, the budget and retention on the right;
  // on a phone the budget comes first.
  import BudgetCard from '#lib/features/ai-settings/BudgetCard.svelte';
  import FeatureSwitches from '#lib/features/ai-settings/FeatureSwitches.svelte';
  import RetentionCard from '#lib/features/ai-settings/RetentionCard.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('settings.tab.ai')}</title></svelte:head>

<div class="cols">
  <div class="main"><FeatureSwitches features={data.features} transcriptionOffered={data.transcriptionOffered} {form} /></div>
  <div class="side">
    <BudgetCard budgetUsd={data.budgetUsd} spentUsd={data.spentUsd} {form} />
    <RetentionCard retention={data.retention} lastCleanup={data.lastCleanup} {form} />
  </div>
</div>

<style>
  .cols { display: grid; grid-template-columns: 1.25fr 1fr; gap: 20px; align-items: start; }
  .main, .side { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
  @media (max-width: 900px) {
    .cols { grid-template-columns: 1fr; }
    .side { display: contents; }
    .main { order: 2; }
    .side > :global(:last-child) { order: 3; }
  }
</style>
