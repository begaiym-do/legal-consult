<script>
  // Step 2 of the lawyer login (CabinetLoginVerify, CabinetLoginLost): 6 digits from Google Authenticator.
  // «keep this device for 30 days» keeps the session; «lost your phone?» opens the help below.
  import { tick } from 'svelte';
  import { enhance } from '$app/forms';
  import business from '#config/business.js';
  import Button from '#lib/components/ui/Button.svelte';
  import Checkbox from '#lib/components/ui/Checkbox.svelte';
  import CodeInput from '#lib/components/ui/CodeInput.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import LawyerAuthPanel from './LawyerAuthPanel.svelte';
  import LostPhoneHelp from './LostPhoneHelp.svelte';

  /** @type {{ keep: boolean, form: { error?: string, params?: Record<string, any> } | null }} */
  let { keep, form } = $props();
  const { t } = useI18n();
  let code = $state('');
  let busy = $state(false);
  let lost = $state(false);
  /** @type {HTMLFormElement | undefined} */
  let codeForm = $state();
  async function submitWhenFull() {
    await tick();
    codeForm?.requestSubmit();
  }
</script>

<LawyerAuthPanel step={2} title={t('lawyer.verify.title')} lead={t('stepUp.text')}>
  <FormMessage code={form?.error} params={form?.params} context="lawyer" />
  <form method="POST" class="form" bind:this={codeForm}
    use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; code = ''; }; }}>
    <CodeInput length={business.authenticatorDigits} label={t('lawyer.verify.label')} name="code" bind:value={code}
      invalid={form?.error === 'WRONG_CODE'} oncomplete={submitWhenFull} />
    <Checkbox name="keep" checked={keep} label={t('auth.remember30')} />
    <Button variant="strong" size="l" type="submit" full disabled={busy || code.length !== business.authenticatorDigits}>{t('nav.login')}</Button>
  </form>
  <div class="links">
    <button type="button" class="link strong" aria-expanded={lost} onclick={() => (lost = !lost)}>{t('lawyer.verify.lost')}</button>
    <form method="POST" action="/cabinet/logout"><button type="submit" class="link">{t('lawyer.verify.back')}</button></form>
  </div>
  {#if lost}<LostPhoneHelp />{/if}
</LawyerAuthPanel>

<style>
  .form { margin: 0; display: flex; flex-direction: column; gap: 20px; }
  .links { display: flex; flex-wrap: wrap; gap: 20px; }
  .links form { margin: 0; }
  .link {
    min-height: var(--tap-min); padding: 0; border: 0; background: none; font: inherit; font-size: var(--fs-note);
    color: var(--muted); text-decoration: underline; cursor: pointer;
  }
  .strong { color: var(--text); font-weight: 600; }
</style>
