<script>
  import business, { emailExample } from '#config/business.js';
  // Step 1 of the client login (ClientLogin, ClientLoginWrong, ClientLoginLocked).
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import Divider from './Divider.svelte';
  import Countdown from '#lib/components/shared/Countdown.svelte';

  /** @type {{ form: { email?: string, error?: string, params?: Record<string, any> } | null }} */
  let { form } = $props();
  const { t } = useI18n();
  let busy = $state(false);
  let lockedLeft = $state(0);
  const lockedUntil = $derived(form?.error === 'LOCKED' || form?.error === 'TOO_MANY' ? form.params?.until : null);
</script>

<AuthCard step={`${t('auth.step', { n: 1 })} · ${t('auth.login.stepName')}`} title={t('auth.login.title')} lead={t('auth.login.lead')}>
  <FormMessage code={form?.error} params={form?.params} />
  <form method="POST" class="form" use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; }}>
    <TextField label={t('auth.email')} name="email" type="email" size="l" autocomplete="email" required
      placeholder={emailExample} value={form?.email ?? ''} />
    <TextField label={t('auth.password')} name="password" type="password" size="l" autocomplete="current-password" required
      placeholder={t('auth.passwordPlaceholder')} invalid={form?.error === 'WRONG_PASSWORD'}>
      {#snippet labelAside()}<a class="aside" href="/reset">{t('auth.forgot')}</a>{/snippet}
    </TextField>
    {#if lockedUntil && lockedLeft > 0}
      <Button size="l" full disabled><Countdown until={lockedUntil} bind:left={lockedLeft} key="auth.login.lockedButton" /></Button>
    {:else}
      {#if lockedUntil}<Countdown until={lockedUntil} bind:left={lockedLeft} hidden />{/if}
      <Button variant="primary" size="l" type="submit" full disabled={busy}>{t('auth.login.submit')}</Button>
    {/if}
  </form>
  <Divider text={t('auth.login.noAccount')} />
  <Button variant="outline" size="l" href="/signup" full>{t('auth.login.createAccount')}</Button>
</AuthCard>

<style>
  .form { margin: 0; display: flex; flex-direction: column; gap: 14px; }
  .aside { font-size: var(--fs-small); font-weight: 600; }
</style>
