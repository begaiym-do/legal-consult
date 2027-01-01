<script>
  // "How the client sees the requisites": the same card as on the payment page, with a sample code.
  import RequisitesCard from '#lib/components/shared/RequisitesCard.svelte';
  import { clientView } from '#lib/logic/requisites.js';
  import { useI18n } from '#lib/i18n/context.js';
  import RequisitesSection from './RequisitesSection.svelte';

  /** @type {{ r: import('#lib/logic/requisites.js').Requisites, sampleCode: string }} */
  let { r, sampleCode } = $props();
  const { t } = useI18n();
</script>

<RequisitesSection id="req-preview" title={t('requisites.preview.title')} tone="soft">
  <div class="client"><RequisitesCard details={clientView(r, sampleCode)} paymentCode={sampleCode} /></div>
</RequisitesSection>

<style>
  .client { max-width: 520px; padding: var(--space-4); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); }
</style>
