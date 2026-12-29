<script>
  // Bank account card: recipient, bank, BIK, account, INN and the "show to clients" switch.
  import Checkbox from '#lib/components/ui/Checkbox.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import RequisitesSection from './RequisitesSection.svelte';

  /** @type {{ r: import('#lib/logic/requisites.js').Requisites, error?: (field: string) => string | undefined }} */
  let { r = $bindable(), error = () => undefined } = $props();
  const { t } = useI18n();
</script>

<RequisitesSection id="req-bank" title={t('requisites.bank.title')} lead={t('requisites.bank.lead')}>
  {#snippet aside()}<Checkbox label={t('requisites.show')} bind:checked={r.showBank} />{/snippet}
  <TextField label={t('requisites.recipient')} bind:value={r.recipient} hint={t('requisites.recipientHint')} error={error('recipient')} autocomplete="off" />
  <div class="grid">
    <TextField label={t('requisites.field.bankName')} bind:value={r.bankName} error={error('bankName')} disabled={!r.showBank} autocomplete="off" />
    <TextField label={t('requisites.field.bik')} bind:value={r.bik} error={error('bik')} disabled={!r.showBank} inputmode="numeric" autocomplete="off" />
    <TextField label={t('requisites.field.account')} bind:value={r.account} error={error('account')} disabled={!r.showBank} inputmode="numeric" autocomplete="off" />
    <TextField label={t('requisites.field.inn')} bind:value={r.inn} hint={t('requisites.innHint')} error={error('inn')} disabled={!r.showBank} inputmode="numeric" autocomplete="off" />
  </div>
</RequisitesSection>

<style>
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
  @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
</style>
