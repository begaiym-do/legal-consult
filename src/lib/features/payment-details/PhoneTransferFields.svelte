<script>
  // Transfer by phone card: bank or wallet, phone number and the "show to clients" switch.
  import Checkbox from '#lib/components/ui/Checkbox.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import RequisitesSection from './RequisitesSection.svelte';

  /** @type {{ r: import('#lib/logic/requisites.js').Requisites, error?: (field: string) => string | undefined }} */
  let { r = $bindable(), error = () => undefined } = $props();
  const { t } = useI18n();
  const lead = $derived(r.showPhone ? t('requisites.phoneWay.lead') : `${t('requisites.phoneWay.lead')} ${t('requisites.phoneWay.off')}`);
</script>

<RequisitesSection id="req-phone" title={t('requisites.phone')} {lead}>
  {#snippet aside()}<Checkbox label={t('requisites.show')} bind:checked={r.showPhone} />{/snippet}
  <div class="grid">
    <TextField label={t('requisites.field.phoneBank')} bind:value={r.phoneBank} error={error('phoneBank')} disabled={!r.showPhone} autocomplete="off" />
    <TextField label={t('requisites.field.phone')} bind:value={r.phone} error={error('phone')} disabled={!r.showPhone} type="tel" inputmode="tel" autocomplete="off" />
  </div>
</RequisitesSection>

<style>
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
  @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
</style>
