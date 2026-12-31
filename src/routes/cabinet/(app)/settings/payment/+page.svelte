<script>
  // Settings, requisites tab (CabinetSettingsPayment): bank account, transfer by phone, purpose, the client's view,
  // save (warning + fresh code) and the history. The server and the database check everything again.
  import Notice from '#lib/components/ui/Notice.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import { authMessage } from '#lib/components/shared/form-messages.js';
  import BankAccountFields from '#lib/features/payment-details/BankAccountFields.svelte';
  import PhoneTransferFields from '#lib/features/payment-details/PhoneTransferFields.svelte';
  import PurposeField from '#lib/features/payment-details/PurposeField.svelte';
  import RequisitesHistory from '#lib/features/payment-details/RequisitesHistory.svelte';
  import RequisitesPreview from '#lib/features/payment-details/RequisitesPreview.svelte';
  import SaveRequisites from '#lib/features/payment-details/SaveRequisites.svelte';
  import { groupAccount } from '#lib/logic/requisites.js';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const i18n = useI18n();
  const { t } = i18n;
  // the sample code of the mockup, only for the preview
  const SAMPLE_CODE = '583214';
  const empty = {
    recipient: '', showBank: true, bankName: '', account: '', bik: '', inn: '', showPhone: false, phoneBank: '', phone: '',
    purpose: t('requisites.purpose.default', { tag: data.tag }), isExample: false
  };
  // requisites saved before 2026-12-29 have no purpose yet: start with the default text
  const start = data.requisites
    ? { ...data.requisites, account: groupAccount(data.requisites.account), purpose: data.requisites.purpose || empty.purpose }
    : empty;
  let r = $state(structuredClone(start));
  const payload = $derived(JSON.stringify(r));
  const WHOLE_FORM = ['form', 'ways'];
  /** @param {string} field */
  const error = (field) => (form?.field === field ? t(`requisites.error.${field}`, { tag: data.tag, code: data.countryCode }) : undefined);
  const codeError = $derived(form?.codeError ? authMessage(form.codeError, form.params, i18n, 'lawyer')?.text : undefined);
</script>

<svelte:head><title>{t('cabinet.nav.settings')} · {t('requisites.title')}</title></svelte:head>

{#if data.loadError}
  <FormMessage code={data.loadError} context="lawyer" />
{:else}
  {#if !data.requisites}
    <Notice tone="danger" icon="info">{t('requisites.missing')}</Notice>
  {:else if data.requisites.isExample}
    <Notice tone="danger" icon="info"><strong>{t('requisites.example')}</strong> {t('requisites.exampleText')}</Notice>
  {/if}

  <BankAccountFields bind:r {error} />
  <PhoneTransferFields bind:r {error} />
  <PurposeField bind:r sampleCode={SAMPLE_CODE} {error} />
  <RequisitesPreview {r} sampleCode={SAMPLE_CODE} />

  {#if form?.saved}<Notice tone="ok">{t('requisites.saved')}</Notice>{/if}
  {#if WHOLE_FORM.includes(form?.field)}<Notice tone="danger">{t(`requisites.error.${form.field}`)}</Notice>{/if}
  {#if form?.dbError}<FormMessage code={form.dbError} context="lawyer" />{/if}
  {#key form}
    <SaveRequisites {payload} affected={data.affected} stage={form?.stage ?? ''} {codeError} />
  {/key}

  <RequisitesHistory items={data.history.items} more={data.history.more} />
{/if}
