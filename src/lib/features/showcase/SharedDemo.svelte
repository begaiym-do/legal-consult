<script>
  // Shared parts: requisites, step-up code dialog, consent, AI unavailable, cookie notice.
  import RequisitesCard from '#lib/components/shared/RequisitesCard.svelte';
  import StepUpCodeDialog from '#lib/components/shared/StepUpCodeDialog.svelte';
  import ConsentCheckbox from '#lib/components/shared/ConsentCheckbox.svelte';
  import AiUnavailable from '#lib/components/shared/AiUnavailable.svelte';
  import CookieNotice from '#lib/components/shared/CookieNotice.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import Section from './Section.svelte';

  const { t } = useI18n();
  let stepUp = $state(false);
  let agreed = $state(false);
  // Sample requisites: placeholders only, the real ones are entered in the cabinet (spec 3.4).
  const details = { recipient: 'N. T.', bank: 'Example Bank', account: '1234 5678 9012 3456' };
</script>

<Section id="shared" title={t('showcase.section.shared')}>
  <div class="demo-grid">
    <RequisitesCard {details} paymentCode="583214" />
    <div class="stack">
      <Button variant="primary" icon="lock" onclick={() => (stepUp = true)}>{t('showcase.stepUp.open')}</Button>
      <ConsentCheckbox name="agree" version={1} href="/agreement" linkText={t('showcase.consentLink')} bind:checked={agreed}>
        {t('showcase.consent')}
      </ConsentCheckbox>
      <AiUnavailable />
      <CookieNotice preview />
    </div>
  </div>
</Section>

<StepUpCodeDialog bind:open={stepUp} action={t('showcase.stepUp.action')} onsubmit={() => (stepUp = false)} />

<style>
  .stack { display: flex; flex-direction: column; gap: var(--space-4); align-items: flex-start; }
</style>
