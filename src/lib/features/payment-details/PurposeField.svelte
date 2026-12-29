<script>
  // Transfer purpose card: the lawyer's text with the tag the site replaces by the payment code.
  import TextField from '#lib/components/ui/TextField.svelte';
  import { purposeText } from '#lib/logic/requisites.js';
  import { useI18n } from '#lib/i18n/context.js';
  import RequisitesSection from './RequisitesSection.svelte';

  /** @type {{ r: import('#lib/logic/requisites.js').Requisites, sampleCode: string, error?: (field: string) => string | undefined }} */
  let { r = $bindable(), sampleCode, error = () => undefined } = $props();
  const { t } = useI18n();
</script>

<RequisitesSection id="req-purpose" title={t('requisites.purpose.title')} lead={t('requisites.purpose.lead')}>
  <TextField label={t('requisites.field.purpose')} bind:value={r.purpose} autocomplete="off"
    error={error('purpose') ?? error('purposeTag')} />
  <p class="sees">{t('requisites.purpose.sees')} <strong>{purposeText(r.purpose, sampleCode)}</strong></p>
</RequisitesSection>

<style>
  .sees { margin: calc(-1 * var(--space-2)) 0 0; color: var(--muted); font-size: var(--fs-small); }
  .sees strong { color: var(--text); }
</style>
